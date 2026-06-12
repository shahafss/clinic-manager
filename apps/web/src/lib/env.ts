/**
 * Server-side environment assertion for the web app.
 * Imported by next.config.mjs so a misconfigured build fails loudly at
 * build/start time rather than silently 502-ing every API call in production.
 */

if (process.env.VERCEL_ENV === 'production') {
  const target = process.env.API_PROXY_TARGET;
  if (!target) {
    throw new Error(
      'Missing required environment variable: API_PROXY_TARGET must be set to the Railway API URL in production.',
    );
  }
  try {
    new URL(target);
  } catch {
    throw new Error(
      `API_PROXY_TARGET is not a valid URL: "${target}". Set it to the Railway API base URL (e.g. https://api.example.up.railway.app).`,
    );
  }
}
