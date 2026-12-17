import { app } from './app.js';
import { config } from './config/index.js';

app.listen(config.port, () => {
  console.log(`[server] listening on http://localhost:${config.port}`);
  if (!config.groq.apiKey) {
    console.warn('[server] GROQ_API_KEY is not set — analyses will fail until you add it to .env');
  }
  if (!config.tavily.apiKey) {
    console.warn('[server] TAVILY_API_KEY is not set — agents will run ungrounded until you add it to .env');
  }
});
