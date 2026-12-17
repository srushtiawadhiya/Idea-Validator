import { query } from '../config/db.js';
import { AppError } from '../utils/errors.js';
import { runMarketAgent } from './agents/marketAgent.js';
import { runCompetitionAgent } from './agents/competitionAgent.js';
import { runMonetizationAgent } from './agents/monetizationAgent.js';
import { runRiskAgent } from './agents/riskAgent.js';
import { runSynthesisAgent } from './agents/synthesisAgent.js';

const AGENTS = [
  { type: 'market', run: runMarketAgent },
  { type: 'competition', run: runCompetitionAgent },
  { type: 'monetization', run: runMonetizationAgent },
  { type: 'risk', run: runRiskAgent },
];

async function setValidationStatus(id, status, extra = {}) {
  const fields = ['status = $2', ...Object.keys(extra).map((k, i) => `${k} = $${i + 3}`)];
  await query(
    `UPDATE validations SET ${fields.join(', ')} WHERE id = $1`,
    [id, status, ...Object.values(extra)]
  );
}

async function markAgentJob(validationId, agentType, status, patch = {}) {
  const sets = ['status = $3'];
  const params = [validationId, agentType, status];
  let i = 4;
  for (const [key, value] of Object.entries(patch)) {
    sets.push(`${key} = $${i}`);
    params.push(value);
    i += 1;
  }
  await query(
    `UPDATE agent_jobs SET ${sets.join(', ')} WHERE validation_id = $1 AND agent_type = $2`,
    params
  );
}

/**
 * Builds a compact digest (score + 3 key findings per agent) for synthesis.
 * This replaces dumping full JSON into synthesis — saves ~1000 tokens.
 */
function buildDigest(resultsByType) {
  const lines = [];
  const agentLabels = {
    market: 'MARKET',
    competition: 'COMPETITION',
    monetization: 'MONETIZATION',
    risk: 'RISK',
  };
  for (const [type, label] of Object.entries(agentLabels)) {
    const r = resultsByType[type];
    if (!r) { lines.push(`${label}: no data`); continue; }
    const findings = (r.key_findings || []).slice(0, 3).map(f => `  - ${f}`).join('\n');
    lines.push(`${label} (${r.score}/100):\n${findings}`);
  }
  return lines.join('\n\n');
}

export async function runValidationPipeline(validationId) {
  const { rows } = await query('SELECT id, idea_text, target_market FROM validations WHERE id = $1', [validationId]);
  const validation = rows[0];
  if (!validation) throw new AppError(`Validation ${validationId} not found`, 404, 'NOT_FOUND');

  const input = { ideaText: validation.idea_text, targetMarket: validation.target_market };

  await setValidationStatus(validationId, 'researching');

  const settled = await Promise.allSettled(
    AGENTS.map(async ({ type, run }) => {
      await markAgentJob(validationId, type, 'running', { started_at: new Date() });
      try {
        const result = await run(input);
        await markAgentJob(validationId, type, 'completed', { finished_at: new Date() });
        return { type, result };
      } catch (err) {
        await markAgentJob(validationId, type, 'failed', {
          finished_at: new Date(),
          error_message: err.message?.slice(0, 500),
        });
        throw err;
      }
    })
  );

  const resultsByType = {};
  const allSources = [];
  let sourceOffset = 0;
  const failures = [];

  for (const outcome of settled) {
    if (outcome.status === 'fulfilled') {
      const { type, result } = outcome.value;
      const { _sources = [], ...rest } = result;
      resultsByType[type] = rest;
      allSources.push(...(_sources || []).map((s, idx) => ({ ...s, agent: type, index: sourceOffset + idx + 1 })));
      sourceOffset += _sources.length;
    } else {
      failures.push(outcome.reason?.message || 'Unknown agent failure');
    }
  }

  const successCount = Object.keys(resultsByType).length;
  if (successCount < 2) {
    await setValidationStatus(validationId, 'failed', {
      error_message: `Too many agents failed (${failures.join(' | ')})`,
    });
    throw new AppError(`Validation pipeline failed: only ${successCount}/4 agents succeeded`, 500, 'PIPELINE_FAILED');
  }

  await setValidationStatus(validationId, 'synthesizing');

  // Build scores object and slim digest — keeps synthesis input small
  const scores = {
    market: resultsByType.market?.score ?? 50,
    competition: resultsByType.competition?.score ?? 50,
    monetization: resultsByType.monetization?.score ?? 50,
    risk: resultsByType.risk?.score ?? 50,
  };
  const digest = buildDigest(resultsByType);

  const synthesis = await runSynthesisAgent({
    ideaText: validation.idea_text,
    targetMarket: validation.target_market,
    scores,
    digest,
  });

  await query(
    `UPDATE validations SET
       status = 'completed',
       overall_score = $2,
       verdict = $3,
       verdict_summary = $4,
       market_result = $5,
       competition_result = $6,
       monetization_result = $7,
       risk_result = $8,
       sources = $9,
       completed_at = CURRENT_TIMESTAMP
     WHERE id = $1`,
    [
      validationId,
      synthesis.overall_score,
      synthesis.verdict,
      synthesis.verdict_summary,
      JSON.stringify(resultsByType.market || null),
      JSON.stringify(resultsByType.competition || null),
      JSON.stringify(resultsByType.monetization || null),
      JSON.stringify(resultsByType.risk || null),
      JSON.stringify({
        items: allSources,
        top_strengths: synthesis.top_strengths,
        top_concerns: synthesis.top_concerns,
        recommended_next_steps: synthesis.recommended_next_steps,
      }),
    ]
  );

  return { validationId, synthesis, resultsByType };
}