import { completeJSON } from '../groqClient.js';

const SYSTEM_PROMPT = `VC partner. Render a DECISIVE verdict from 4 analyst scores.

VERDICT RULES (strict):
- Use the pre-calculated weighted score provided — do not recalculate it
- GO: score>=72 AND no agent below 55
- CONDITIONAL_GO: score 50-71, OR score>=72 but 1-2 agents below 50
- NO_GO: score<50 OR any agent below 30 OR saturated market with no differentiation

Be direct and harsh if needed. Founders need truth, not encouragement. 
Top concerns must be specific to this idea — never generic like "execution is hard".

Respond with JSON only:
{
  "overall_score": 70,
  "verdict": "GO",
  "verdict_summary": "string",
  "top_strengths": ["string", "string"],
  "top_concerns": ["string", "string"],
  "recommended_next_steps": ["string", "string", "string"]
}`;

// Called by orchestrator with a pre-built slim digest instead of full agent JSON
export async function runSynthesisAgent({ ideaText, targetMarket, digest, scores }) {
  const weighted = Math.round(
    scores.market * 0.30 +
    scores.competition * 0.25 +
    scores.monetization * 0.25 +
    scores.risk * 0.20
  );

  const user = `IDEA: ${ideaText}
MARKET: ${targetMarket || 'General'}

SCORES: market=${scores.market} competition=${scores.competition} monetization=${scores.monetization} risk=${scores.risk}
WEIGHTED SCORE: ${weighted}/100 — use this exact number as overall_score, do not recalculate.

ANALYST FINDINGS:
${digest}

Apply verdict rules strictly. Weighted score ${weighted} → ${weighted >= 72 ? 'GO if no agent below 55' : weighted >= 50 ? 'CONDITIONAL_GO' : 'NO_GO'}.`;

  return completeJSON({ system: SYSTEM_PROMPT, user, temperature: 0.3, maxTokens: 800 });
}