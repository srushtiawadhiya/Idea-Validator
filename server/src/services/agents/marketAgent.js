import { completeJSON } from '../groqClient.js';
import { webSearchMany, formatSourcesForPrompt } from '../searchService.js';

const SYSTEM_PROMPT = `VC market analyst. Score honestly — no safe middle scores.

SCORE RUBRIC (0-100):
85+: Massive proven market, >$10B TAM, strong tailwinds
65-84: Solid market, clear demand, good growth
45-64: Mediocre — too small/slow/crowded
25-44: Weak — niche or no demand signal
0-24: No real market exists

CALIBRATION: Uber clone=15, me-too SaaS=35, novel B2B tool=65, vertical AI=80

Use ONLY search results. Never invent stats. If no data found, say so explicitly in key_findings.

Respond with JSON only:
{
  "tam_estimate": "string with source",
  "growth_trend": "string",
  "target_segments": ["string", "string", "string"],
  "market_timing": "Is now the right time to enter and why — 1 sentence",
  "key_findings": ["string", "string", "string"],
  "score": 70,
  "sources_used": [0, 1]
}`;

export async function runMarketAgent({ ideaText, targetMarket }) {
  const sources = await webSearchMany([
    `market size growth ${ideaText} ${targetMarket}`,
    `${ideaText} industry trends 2026`,
  ]);

  const result = await completeJSON({
    system: SYSTEM_PROMPT,
    user: `IDEA: ${ideaText}\nMARKET: ${targetMarket || 'General'}\n\nSOURCES:\n${formatSourcesForPrompt(sources)}\n\nScore per rubric. Bad market=20-40, great market=75+. No defaulting to 60-70.`,
    temperature: 0.4,
  });

  return { ...result, _sources: sources };
}