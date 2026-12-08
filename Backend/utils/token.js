import jwt from 'jsonwebtoken';
import env from '../config/env.js';

export const AUTH_COOKIE = 'jwt';
const ALGORITHM = 'HS256';

// In production the frontend and API usually live on different sites, so the cookie
// must be SameSite=None + Secure to be sent on cross-site XHR. In dev (localhost:3000 ->
// localhost:8000) both are the same site, so Lax works over plain http.
export const authCookieOptions = () => ({
  httpOnly: true,
  secure: env.isProd,
  sameSite: env.isProd ? 'none' : 'lax',
  path: '/',
});

export const signToken = (user) =>
  jwt.sign({ id: user.id, role: user.role }, env.jwtSecret, {
    algorithm: ALGORITHM,
    expiresIn: env.jwtExpiresIn,
  });

export const verifyToken = (token) => jwt.verify(token, env.jwtSecret, { algorithms: [ALGORITHM] });

export const setAuthCookie = (res, user) => {
  res.cookie(AUTH_COOKIE, signToken(user), {
    ...authCookieOptions(),
    maxAge: env.cookieExpiresDays * 24 * 60 * 60 * 1000,
  });
};

export const clearAuthCookie = (res) => res.clearCookie(AUTH_COOKIE, authCookieOptions());
