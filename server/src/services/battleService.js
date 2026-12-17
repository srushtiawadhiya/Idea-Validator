import { query } from '../config/db.js';
import { completeJSON } from './groqClient.js';
import { AppError } from '../utils/errors.js';

const SYSTEM_PROMPT = `You are a venture partner forced to choose only ONE of two startup ideas
to fund this quarter — you cannot fund both. You're given two completed VC-style analyses
(market, competition, monetization, risk, and a final verdict for each). Make a decisive call.
Ties are not allowed — if it's close, say so honestly but still pick a winner and explain the
deciding factor.

Respond with ONLY a JSON object in this exact shape:
{
  "winner": "A" | "B",
  "reasoning": "3-4 sentence decisive explanation of why this one wins, written like a partner closing out a debate",
  "comparison": {
    "market":        { "a_score": <int>, "b_score": <int>, "note": "one sentence on the gap" },
    "competition":   { "a_score": <int>, "b_score": <int>, "note": "one sentence on the gap" },
    "monetization":  { "a_score": <int>, "b_score": <int>, "note": "one sentence on the gap" },
    "risk":          { "a_score": <int>, "b_score": <int>, "note": "one sentence on the gap" }
  },
  "deciding_factor": "single sentence naming the one factor that tipped it"
}`;

function summarize(v) {
  return {
    idea: v.idea_text,
    target_market: v.target_market,
    overall_score: v.overall_score,
    verdict: v.verdict,
    market_score: v.market_result?.score,
    competition_score: v.competition_result?.score,
    monetization_score: v.monetization_result?.score,
    risk_score: v.risk_result?.score,
    key_market_findings: v.market_result?.key_findings,
    key_risks: v.risk_result?.risks?.map((r) => r.description),
  };
}

export async function createBattle(userId, validationAId, validationBId) {
  if (validationAId === validationBId) {
    throw new AppError('Pick two different validations to compare.', 400, 'SAME_VALIDATION');
  }

  const { rows } = await query(
    `SELECT id, idea_text, target_market, overall_score, verdict, market_result, competition_result, monetization_result, risk_result 
     FROM validations WHERE id IN ($1, $2) AND user_id = $3 AND status = 'completed'`,
    [validationAId, validationBId, userId]
  );

  if (rows.length !== 2) {
    throw new AppError(
      'Both validations must exist, belong to you, and be fully completed before battling.',
      400,
      'VALIDATIONS_NOT_READY'
    );
  }

  const { rows: created } = await query(
    `INSERT INTO battles (user_id, validation_a_id, validation_b_id, status)
     VALUES ($1, $2, $3, 'pending') RETURNING *`,
    [userId, validationAId, validationBId]
  );

  return created[0];
}

export async function runBattlePipeline(battleId) {
  const { rows } = await query('SELECT id, validation_a_id, validation_b_id FROM battles WHERE id = $1', [battleId]);
  const battle = rows[0];
  if (!battle) throw new AppError(`Battle ${battleId} not found`, 404, 'NOT_FOUND');

  await query(`UPDATE battles SET status = 'running' WHERE id = $1`, [battleId]);

  const { rows: validations } = await query(
    `SELECT id, idea_text, target_market, overall_score, verdict, market_result, competition_result, monetization_result, risk_result 
     FROM validations WHERE id IN ($1, $2)`,
    [battle.validation_a_id, battle.validation_b_id]
  );
  const a = validations.find((v) => v.id === battle.validation_a_id);
  const b = validations.find((v) => v.id === battle.validation_b_id);

  try {
    const result = await completeJSON({
      system: SYSTEM_PROMPT,
      user: `IDEA A:\n${JSON.stringify(summarize(a), null, 2)}\n\nIDEA B:\n${JSON.stringify(summarize(b), null, 2)}`,
      temperature: 0.3,
      maxTokens: 900,
    });

    const winnerId = result.winner === 'A' ? a.id : b.id;

    await query(
      `UPDATE battles SET
         status = 'completed',
         winner_validation_id = $2,
         reasoning = $3,
         comparison = $4,
         completed_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [battleId, winnerId, result.reasoning, JSON.stringify({ ...result.comparison, deciding_factor: result.deciding_factor })]
    );
  } catch (err) {
    await query(`UPDATE battles SET status = 'failed' WHERE id = $1`, [battleId]);
    throw err;
  }
}
