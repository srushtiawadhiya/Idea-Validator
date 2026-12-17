import { config } from '../config/index.js';
import { AppError } from '../utils/errors.js';

const TAVILY_URL = 'https://api.tavily.com/search';

/**
 * Grounding step: runs a real web search and returns compact, citable results.
 * This is what lets each agent cite sources instead of inventing market-size
 * numbers from training data — the actual mechanism behind "hallucination prevention".
 *
 * Returns: [{ title, url, snippet }]
 */
export async function webSearch(searchQuery, { maxResults = 2 } = {}) {
  if (!config.tavily.apiKey) {
    // Fail soft: agents can still run (and will say so in their output) rather
    // than hard-crashing a whole validation because grounding is unconfigured.
    console.warn('[search] TAVILY_API_KEY not set — running ungrounded. Add it to server/.env');
    return [];
  }

  const res = await fetch(TAVILY_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: config.tavily.apiKey,
      query: searchQuery,
      max_results: maxResults,
      search_depth: 'basic',
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new AppError(`Search grounding failed (${res.status}): ${text.slice(0, 200)}`, 502, 'SEARCH_FAILED');
  }

  const data = await res.json();
  return (data.results || []).map((r) => ({
    title: r.title,
    url: r.url,
    snippet: (r.content || '').slice(0, 200),
  }));
}

/** Runs several searches in parallel and flattens+dedupes results by URL. */
export async function webSearchMany(queries) {
  const settled = await Promise.allSettled(queries.map((q) => webSearch(q)));
  const seen = new Set();
  const merged = [];
  for (const result of settled) {
    if (result.status !== 'fulfilled') continue;
    for (const item of result.value) {
      if (seen.has(item.url)) continue;
      seen.add(item.url);
      merged.push(item);
    }
  }
  return merged;
}

/** Formats search results into a citable block to inject into a prompt. */
export function formatSourcesForPrompt(sources) {
  if (!sources.length) {
    return 'No live search results were available. Clearly flag any figures below as estimates, not sourced facts.';
  }
  return sources
    .map((s, i) => `[${i + 1}] ${s.title}\n${s.url}\n${s.snippet}`)
    .join('\n\n');
}
