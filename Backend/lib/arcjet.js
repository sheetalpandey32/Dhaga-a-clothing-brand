import arcjet, { detectBot, shield, tokenBucket } from '@arcjet/node';
import env from '../config/env.js';

// Arcjet is optional: without ARCJET_KEY the API still runs, just without this protection.
const aj = env.arcjetKey
  ? arcjet({
      key: env.arcjetKey,
      characteristics: ['ip.src'],
      rules: [
        // common attacks: SQL injection, XSS, ...
        shield({ mode: env.arcjetMode }),
        // block automated clients except search engines
        detectBot({ mode: env.arcjetMode, allow: ['CATEGORY:SEARCH_ENGINE'] }),
        // per-IP rate limit: bucket of 30, refills 15 tokens every 10s
        tokenBucket({ mode: env.arcjetMode, refillRate: 15, interval: 10, capacity: 30 }),
      ],
    })
  : null;

export const arcjetMiddleware = async (req, res, next) => {
  if (!aj || req.method === 'OPTIONS') return next();

  try {
    const decision = await aj.protect(req, { requested: 1 });

    if (decision.isDenied()) {
      if (decision.reason.isRateLimit()) {
        return res.status(429).json({ success: false, message: 'Too many requests. Please slow down.' });
      }
      if (decision.reason.isBot()) {
        return res.status(403).json({ success: false, message: 'Automated access is not allowed.' });
      }
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    // A "trusted" bot whose IP doesn't match its claimed identity
    if (decision.results.some((r) => r.reason.isBot?.() && r.reason.isSpoofed?.())) {
      return res.status(403).json({ success: false, message: 'Spoofed bot detected.' });
    }

    next();
  } catch (error) {
    // Fail open: an Arcjet outage must not take the whole API down.
    console.error('Arcjet error:', error.message);
    next();
  }
};

export default aj;
