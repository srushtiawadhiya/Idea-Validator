import { completeJSON } from '../groqClient.js';
import { webSearchMany, formatSourcesForPrompt } from '../searchService.js';

const SYSTEM_PROMPT = `VC risk analyst. Be skeptical. Higher score = lower risk.

SCORE RUBRIC (0-100):
85+: Minimal risk, execution only, no regulatory issues
65-84: Manageable risks, solvable with good team
45-64: Notable risk — at least one thing could kill it
25-44: High risk — regulatory, technical, or adoption problem
0-24: Very high — graveyard space, regulatory red flags, paradigm shift required

CALIBRATION: Clone in failed market=15, fintech/crypto unclear compliance=30, B2B SaaS=70

Always consider: regulatory exposure, technical complexity, market adoption curve, and competition from incumbents. regulatory_flags must never be empty — write "None identified" if truly none.

Respond with JSON only:
{
  "risks": [{"category": "market", "description": "string", "severity": "low", "citation": 0}],
  "regulatory_flags": ["string"],
  "key_findings": ["string", "string", "string"],
  "score": 70,
  "sources_used": [0, 1]
}`;

export async function runRiskAgent({ ideaText, targetMarket }) {
  const sources = await webSearchMany([
    `${ideaText} risks challenges failures`,
    `regulatory legal ${ideaText} ${targetMarket}`,
  ]);

  const result = await completeJSON({
    system: SYSTEM_PROMPT,
    user: `IDEA: ${ideaText}\nMARKET: ${targetMarket || 'General'}\n\nSOURCES:\n${formatSourcesForPrompt(sources)}\n\nScore per rubric. High risk MUST score 10-40. No defaulting to 60-70.`,
    temperature: 0.4,
  });

  return { ...result, _sources: sources };
}