import 'dotenv/config';

// Centralised, validated environment config. Fail fast at boot instead of at the first request.
const required = ['DATABASE_URL', 'JWT_SECRET'];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`❌ Missing required environment variables: ${missing.join(', ')}`);
  console.error('   Copy Backend/.env.example to Backend/.env and fill it in.');
  process.exit(1);
}

const isProd = process.env.NODE_ENV === 'production';

if (process.env.JWT_SECRET.length < 32) {
  const msg = 'JWT_SECRET is too short (min 32 chars). Generate one with: node -e "console.log(require(\'crypto\').randomBytes(64).toString(\'hex\'))"';
  if (isProd) {
    console.error(`❌ ${msg}`);
    process.exit(1);
  }
  console.warn(`⚠️  ${msg}`);
}

const list = (value, fallback) =>
  (value || fallback)
    .split(',')
    .map((s) => s.trim().replace(/\/$/, ''))
    .filter(Boolean);

const env = {
  isProd,
  port: Number(process.env.PORT) || 8000,
  databaseUrl: process.env.DATABASE_URL,

  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieExpiresDays: Number(process.env.JWT_COOKIE_EXPIRES_DAYS) || 7,

  frontendUrl: (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/$/, ''),
  // Extra allowed CORS origins (comma separated). FRONTEND_URL is always allowed.
  corsOrigins: list(process.env.CORS_ORIGINS, process.env.FRONTEND_URL || 'http://localhost:3000'),

  google: {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    redirectUri: process.env.GOOGLE_REDIRECT_URI,
  },

  arcjetKey: process.env.ARCJET_KEY,
  arcjetMode: process.env.ARCJET_MODE === 'DRY_RUN' ? 'DRY_RUN' : 'LIVE',
};

if (!env.corsOrigins.includes(env.frontendUrl)) env.corsOrigins.push(env.frontendUrl);

export const googleConfigured = () =>
  Boolean(env.google.clientId && env.google.clientSecret && env.google.redirectUri);

export default env;
