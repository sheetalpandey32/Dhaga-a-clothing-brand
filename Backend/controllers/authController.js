import validator from 'validator';
import { User } from '../models/user.js';
import db from '../config/db.js';
import ErrorHandler from '../utils/errorHandler.js';
import { clearAuthCookie, setAuthCookie } from '../utils/token.js';
import { createAuthRequest, exchangeCodeForTokens, getUserInfo } from '../utils/google.js';
import env, { googleConfigured } from '../config/env.js';

const OAUTH_COOKIE = 'google_oauth';

const oauthCookieOptions = () => ({
  httpOnly: true,
  secure: env.isProd,
  sameSite: 'lax',
  path: '/api/user/google',
});

const redirectToLogin = (res, code) => {
  res.clearCookie(OAUTH_COOKIE, oauthCookieOptions());
  return res.redirect(`${env.frontendUrl}/login?error=${code}`);
};

const isString = (v) => typeof v === 'string';

// ---------- email / password ----------
export const register = async (req, res, next) => {
  const { name, email, password, confirmPassword } = req.body ?? {};

  if (![name, email, password, confirmPassword].every(isString) || !name.trim() || !email || !password) {
    return next(new ErrorHandler('Please fill all the required fields', 400));
  }
  if (name.trim().length > 100) {
    return next(new ErrorHandler('Name must be at most 100 characters', 400));
  }
  if (!validator.isEmail(email.trim())) {
    return next(new ErrorHandler('Please enter a valid email address', 400));
  }
  if (password.length < 8 || password.length > 72) {
    return next(new ErrorHandler('Password must be between 8 and 72 characters', 400));
  }
  if (password !== confirmPassword) {
    return next(new ErrorHandler('Password and confirm password do not match', 400));
  }

  if (await User.findByEmail(email)) {
    return next(new ErrorHandler('An account with this email already exists', 409));
  }

  const user = await User.create({ name, email, password });
  setAuthCookie(res, user);
  return res.status(201).json({ success: true, user });
};

export const login = async (req, res, next) => {
  const { email, password } = req.body ?? {};
  if (!isString(email) || !isString(password) || !email || !password) {
    return next(new ErrorHandler('Please provide an email and password', 400));
  }

  const user = await User.verifyLogin(email, password);
  if (!user) return next(new ErrorHandler('Invalid email or password', 401));

  setAuthCookie(res, user);
  return res.status(200).json({ success: true, user });
};

export const logout = (_req, res) => {
  clearAuthCookie(res);
  return res.status(200).json({ success: true, message: 'Logged out successfully' });
};

export const getUserProfile = async (req, res) => {
  const providers = await User.getProviders(req.user.id);
  return res.status(200).json({
    success: true,
    user: {
      ...req.user,
      providers,
      provider: providers.includes('google') ? 'google' : 'email',
    },
  });
};

export const adminLogin = async (req, res, next) => {
  const { email, password } = req.body ?? {};
  if (!isString(email) || !isString(password) || !email || !password) {
    return next(new ErrorHandler('Email and password are required', 400));
  }

  const user = await User.verifyLogin(email, password);
  if (!user) return next(new ErrorHandler('Invalid email or password', 401));
  if (user.role !== 'admin') return next(new ErrorHandler('Access denied. Admin only.', 403));

  setAuthCookie(res, user);
  return res.status(200).json({ success: true, user });
};

export const adminLogout = (_req, res) => {
  clearAuthCookie(res);
  return res.status(200).json({ success: true, message: 'Logged out successfully' });
};

// ---------- Google OAuth (redirect flow with state + PKCE) ----------
export const googleLogin = (_req, res) => {
  if (!googleConfigured()) {
    console.error('Google login requested but GOOGLE_CLIENT_ID / SECRET / REDIRECT_URI are not set');
    return redirectToLogin(res, 'google_unavailable');
  }

  const { url, state, codeVerifier } = createAuthRequest();
  res.cookie(OAUTH_COOKIE, `${state}.${codeVerifier}`, { ...oauthCookieOptions(), maxAge: 10 * 60 * 1000 });
  return res.redirect(url);
};

export const googleCallback = async (req, res) => {
  try {
    const { code, state, error } = req.query;
    if (error) return redirectToLogin(res, 'google_cancelled');
    if (!isString(code) || !isString(state)) return redirectToLogin(res, 'google_failed');

    const [savedState, codeVerifier] = (req.cookies?.[OAUTH_COOKIE] || '').split('.');
    if (!savedState || !codeVerifier || savedState !== state) return redirectToLogin(res, 'google_expired');
    if (!googleConfigured()) return redirectToLogin(res, 'google_unavailable');

    const tokens = await exchangeCodeForTokens(code, codeVerifier);
    const profile = await getUserInfo(tokens.access_token);

    if (!profile.sub || !profile.email) return redirectToLogin(res, 'google_failed');
    if (profile.email_verified !== true) return redirectToLogin(res, 'google_unverified');

    const user = await User.findOrCreateFromGoogle({
      sub: profile.sub,
      email: profile.email,
      name: profile.name,
    });

    res.clearCookie(OAUTH_COOKIE, oauthCookieOptions());
    setAuthCookie(res, user);
    return res.redirect(`${env.frontendUrl}${user.role === 'admin' ? '/admin' : '/account'}`);
  } catch (err) {
    console.error('Google callback error:', err.message);
    return redirectToLogin(res, 'google_failed');
  }
};

// ---------- admin ----------

export const getAllUsers = async (_req, res, next) => {
  try {
    res.status(200).json({ success: true, users: await User.findAll() });
  } catch (error) {
    next(error);
  }
};