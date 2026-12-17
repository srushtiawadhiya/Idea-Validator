import { completeJSON } from '../groqClient.js';
import { webSearchMany, formatSourcesForPrompt } from '../searchService.js';

const SYSTEM_PROMPT = `VC competitive analyst. Score honestly — higher score = more open market opportunity.

SCORE RUBRIC (0-100):
85+: Blue ocean, weak/no direct competitors
65-84: Some competition, clear differentiation possible
45-64: Moderate competition, hard to stand out
25-44: Crowded, many funded players
0-24: Saturated — giants dominate (Uber, Airbnb, Amazon)

CALIBRATION: Uber clone=10, food delivery clone=15, niche vertical CRM=65, novel AI tool=80

SCORING DISCIPLINE: Use the full 0-100 range. A score of 60-70 means "average competition" — only use it if that is genuinely true. Most ideas are either clearly above or below average.

Respond with JSON only:
{
  "competitors": [{"name": "string", "description": "string", "differentiator": "string", "citation": 0}],
  "market_saturation": "low",
  "competitive_gaps": ["string", "string"],
  "key_findings": ["string", "string", "string"],
  "score": 70,
  "sources_used": [0, 1]
}`;

export async function runCompetitionAgent({ ideaText, targetMarket }) {
  const sources = await webSearchMany([
    `competitors alternatives ${ideaText}`,
    `${ideaText} market analysis`,
  ]);

  const result = await completeJSON({
    system: SYSTEM_PROMPT,
    user: `IDEA: ${ideaText}\nMARKET: ${targetMarket || 'General'}\n\nSOURCES:\n${formatSourcesForPrompt(sources)}\n\nScore per rubric. Saturated market with giants MUST score 0-25. Genuinely differentiated idea in open market MUST score 75+. Do not default to 60-70 unless competition is truly average.`,
    temperature: 0.4,
  });

  return { ...result, _sources: sources };
}