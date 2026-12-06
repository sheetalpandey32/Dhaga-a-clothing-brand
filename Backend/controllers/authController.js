import { User } from '../models/user.js';
import ErrorHandler from '../utils/errorHandler.js';
import jwt from 'jsonwebtoken';
import { promisify } from 'node:util';
import { randomBytes } from 'node:crypto';

// ---------- helpers (read env at call time, not import time) ----------
const frontendUrl = () => process.env.FRONTEND_URL || 'http://localhost:3000';

const authCookieOptions = () => {
    const isProd = process.env.NODE_ENV === 'production';
    return {
        httpOnly: true,
        secure: isProd,
        // 'none' lets the cookie work when frontend and backend are on different domains in production
        sameSite: isProd ? 'none' : 'lax',
        path: '/',
    };
};

const signToken = (id) =>
    jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

const setAuthCookie = (res, userId) => {
    const days = Number(process.env.JWT_COOKIE_EXPIRES_IN || process.env.JWT_COOKIE_EXPIRE || 7);
    res.cookie('jwt', signToken(userId), {
        ...authCookieOptions(),
        expires: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
    });
};

const stateCookieOptions = () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax', // must be lax so it's sent when Google redirects back
    path: '/',
});

// Send the user back to the frontend login page with an error code
const googleFail = (res, code) => {
    res.clearCookie('google_oauth_state', stateCookieOptions());
    return res.redirect(`${frontendUrl()}/login?error=${code}`);
};

// ---------- email / password ----------
export const register = async (req, res, next) => {
    try {
        const { name, email, password, confirmPassword } = req.body;

        if (!name || !email || !password || !confirmPassword) {
            return next(new ErrorHandler('Please fill all the required fields', 400));
        }
        if (typeof email !== 'string' || typeof password !== 'string') {
            return next(new ErrorHandler('Invalid email or password format', 400));
        }
        if (password !== confirmPassword) {
            return next(new ErrorHandler('Password and confirm password do not match', 400));
        }
        if (password.length < 8) {
            return next(new ErrorHandler('The minimum length of a password should be 8', 400));
        }

        const existingUser = await User.findByEmail(email);
        if (existingUser) {
            return next(new ErrorHandler('Email already exists', 400));
        }

        const created = await User.create({ name, email, password, confirmPassword });
        const user = await User.findById(created.id); // safe copy without the hash

        setAuthCookie(res, created.id);
        return res.status(201).json({ success: true, user });
    } catch (error) {
        return next(error);
    }
};

export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return next(new ErrorHandler('Please provide an email and password', 400));
        }
        if (typeof email !== 'string' || typeof password !== 'string') {
            return next(new ErrorHandler('Invalid email or password format', 400));
        }

        let user;
        try {
            user = await User.verifyLogin(email, password);
        } catch (error) {
            if (error.message === 'Invalid email or password') {
                return next(new ErrorHandler('Invalid email or password', 401));
            }
            throw error;
        }

        setAuthCookie(res, user.id);
        return res.status(200).json({ success: true, user });
    } catch (error) {
        return next(error);
    }
};

export const logout = (req, res) => {
    res.clearCookie('jwt', authCookieOptions());
    return res.status(200).json({ success: true, message: 'Logged out successfully' });
};

export const getUserProfile = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return next(new ErrorHandler('User is not authenticated', 401));
        }
        return res.status(200).json({ success: true, user });
    } catch (error) {
        return next(error);
    }
};

export const protect = async (req, res, next) => {
    try {
        let token;
        if (req.headers.authorization?.startsWith('Bearer ')) {
            token = req.headers.authorization.split(' ')[1];
        } else if (req.cookies?.jwt) {
            token = req.cookies.jwt; // was req.cookies.token
        }

        if (!token || token === 'null' || token === 'undefined') {
            return next(new ErrorHandler('You are not logged in! Please log in to get access.', 401));
        }

        let decoded;
        try {
            decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);
        } catch {
            return next(new ErrorHandler('Your session has expired. Please log in again.', 401));
        }

        const currentUser = await User.findById(decoded.id);
        if (!currentUser) {
            return next(new ErrorHandler('User no longer exists. Please log in again.', 401));
        }

        if (currentUser.changedPasswordAfter?.(decoded.iat)) {
            return next(new ErrorHandler('User recently changed password! Please log in again.', 401));
        }

        req.user = currentUser;
        next();
    } catch (err) {
        next(err);
    }
};

// ---------- Google OAuth (redirect flow) ----------
export const getGoogleLoginPage = (req, res, next) => {
    const { GOOGLE_CLIENT_ID, GOOGLE_REDIRECT_URI } = process.env;
    if (!GOOGLE_CLIENT_ID || !GOOGLE_REDIRECT_URI) {
        return next(new ErrorHandler('Google login is not configured', 500));
    }

    const state = randomBytes(32).toString('hex');
    const authorizationUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authorizationUrl.search = new URLSearchParams({
        client_id: GOOGLE_CLIENT_ID,
        redirect_uri: GOOGLE_REDIRECT_URI,
        response_type: 'code',
        scope: 'openid email profile',
        state,
        prompt: 'select_account',
    }).toString();

    return res
        .cookie('google_oauth_state', state, { ...stateCookieOptions(), maxAge: 10 * 60 * 1000 })
        .redirect(authorizationUrl.toString());
};

export const googleCallback = async (req, res) => {
    try {
        const { code, state, error } = req.query;
console.log('Google callback:', {
  host: req.headers.host,
  cookies: req.cookies,
  stateFromGoogle: req.query.state,
});
        if (error) return googleFail(res, 'google_cancelled');
        if (!code || !state) return googleFail(res, 'google_failed');

        const savedState = req.cookies?.google_oauth_state;
        if (!savedState || savedState !== state) return googleFail(res, 'google_expired');

        const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI } = process.env;
        if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !GOOGLE_REDIRECT_URI) {
            console.error('Google login env vars missing');
            return googleFail(res, 'google_failed');
        }

        const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                code,
                client_id: GOOGLE_CLIENT_ID,
                client_secret: GOOGLE_CLIENT_SECRET,
                redirect_uri: GOOGLE_REDIRECT_URI,
                grant_type: 'authorization_code',
            }),
        });
        const tokenData = await tokenResponse.json();
        if (!tokenResponse.ok || !tokenData.access_token) {
            console.error('Google token exchange failed:', tokenData);
            return googleFail(res, 'google_failed');
        }

        const profileResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
            headers: { Authorization: `Bearer ${tokenData.access_token}` },
        });
        const googleProfile = await profileResponse.json();
        if (!profileResponse.ok || !googleProfile.email) {
            return googleFail(res, 'google_failed');
        }
        if (googleProfile.verified_email === false) {
            return googleFail(res, 'google_unverified');
        }

        let user = await User.findByEmail(googleProfile.email);
        if (!user) {
            const password = randomBytes(32).toString('hex');
            user = await User.create({
                name: googleProfile.name || googleProfile.email.split('@')[0],
                email: googleProfile.email,
                password,
                confirmPassword: password,
            });
        }
        if (!user) return googleFail(res, 'google_failed');

        res.clearCookie('google_oauth_state', stateCookieOptions());
        setAuthCookie(res, user.id);
        return res.redirect(`${frontendUrl()}/account`);
    } catch (error) {
        console.error('Google callback error:', error);
        return googleFail(res, 'google_failed');
    }
};