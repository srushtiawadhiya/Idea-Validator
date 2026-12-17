import { completeJSON } from '../groqClient.js';
import { webSearchMany, formatSourcesForPrompt } from '../searchService.js';

const SYSTEM_PROMPT = `VC monetization analyst. Score honestly.

SCORE RUBRIC (0-100):
85+: Obvious revenue model, proven willingness to pay, recurring
65-84: Clear path, good pricing comps, customers likely pay
45-64: Unclear who pays or how much
25-44: Weak — needs massive scale or customers resist paying
0-24: No viable model (feature not product, race to zero)

CALIBRATION: B2B SaaS with clear ROI=75, consumer ad-based=35, marketplace chicken-egg=45

Focus on: who pays, how much, how often. Recurring > one-time. B2B > B2C for early stage.

Respond with JSON only:
{
  "recommended_model": "string",
  "pricing_benchmarks": ["string with citation", "string with citation"],
  "revenue_streams": ["string", "string"],
  "unit_economics_notes": "string",
  "key_findings": ["string", "string", "string"],
  "score": 70,
  "sources_used": [0, 1]
}`;

export async function runMonetizationAgent({ ideaText, targetMarket }) {
  const sources = await webSearchMany([
    `pricing monetization ${ideaText} business model`,
    `${ideaText} revenue streams`,
  ]);

  const result = await completeJSON({
    system: SYSTEM_PROMPT,
    user: `IDEA: ${ideaText}\nMARKET: ${targetMarket || 'General'}\n\nSOURCES:\n${formatSourcesForPrompt(sources)}\n\nScore per rubric. Race-to-zero model=20-40. No defaulting to 60-70.`,
    temperature: 0.4,
  });

  return { ...result, _sources: sources };
}