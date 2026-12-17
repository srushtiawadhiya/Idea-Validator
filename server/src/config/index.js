import dotenv from 'dotenv';

dotenv.config();

function required(name, fallback) {
  const value = process.env[name] ?? fallback;
  if (value === undefined || value === '') {
    // We don't throw here for keys that are genuinely optional at boot
    // (e.g. GROQ_API_KEY can be added later) — routes that need them
    // check at call-time via assertConfigured() instead.
    return '';
  }
  return value;
}

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 4000,
  clientUrl: required('CLIENT_URL', 'http://localhost:5173'),

  db: {
    url: required('DATABASE_URL'),
  },

  jwt: {
    accessSecret: required('JWT_ACCESS_SECRET'),
    accessExpiresIn: required('JWT_ACCESS_EXPIRES_IN', '7d'),
  },

  groq: {
    apiKey: required('GROQ_API_KEY'),
    model: required('GROQ_MODEL', 'llama-3.3-70b-versatile'),
  },

  tavily: {
    apiKey: required('TAVILY_API_KEY'),
  },
};

/** Throws a clear, actionable error if a feature's required config is missing.
 *  Called at the point of use (not at boot) so the server can still start
 *  and serve helpful errors instead of crashing on missing optional keys. */
export function assertConfigured(keys) {
  const missing = keys.filter((k) => !k.value);
  if (missing.length) {
    const names = missing.map((k) => k.name).join(', ');
    const err = new Error(
      `Missing required configuration: ${names}. Add these to server/.env`
    );
    err.statusCode = 503;
    err.code = 'CONFIG_MISSING';
    throw err;
  }
}
