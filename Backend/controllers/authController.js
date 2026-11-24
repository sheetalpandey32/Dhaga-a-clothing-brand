import { User } from '../models/user.js';
import ErrorHandler from '../utils/errorHandler.js';
import sendToken from '../utils/sendToken.js';
import jwt from 'jsonwebtoken';
import { promisify } from 'node:util';
import { randomBytes } from 'node:crypto';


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

        // User.create expects confirmPassword and hashes the password itself
        await User.create({ name, email, password, confirmPassword });
        return res.redirect('/login');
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

        // verifyLogin finds the user, checks passwordHash with bcrypt,
        // and returns the user without the hash
        let user;
        try {
            user = await User.verifyLogin(email, password);
        } catch (error) {
            if (error.message === 'Invalid email or password') {
                return next(new ErrorHandler('Invalid email or password', 401));
            }
            throw error; // real errors (DB down, etc.) go to the error handler
        }

        const token = jwt.sign(
            { id: user.id },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRE || '7d' },
        );

        const cookieExpiresIn = Number(
            process.env.JWT_COOKIE_EXPIRES_IN || process.env.JWT_COOKIE_EXPIRE || 7,
        );

        return res
            .status(200)
            .cookie('jwt', token, {
                expires: new Date(Date.now() + cookieExpiresIn * 24 * 60 * 60 * 1000),
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
            })
            .json({ success: true });
    } catch (error) {
        return next(error);
    }
};

export const logout = (req, res) => {
    return res
        .status(200)
        .cookie('jwt', '', {
            expires: new Date(Date.now()),
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
        })
        .json({
            success: true,
            message: 'Logged out successfully',
        });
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

export const protect = async ( req, res, next)=>{
    try{
        let token ;
        if(
            req.headers.authorization && 
            req.headers.authorization.startsWith("Bearer")
        ){
            token = req.headers.authorization.split(" ")[1];
        }else if ( req.cookies && req.cookies.jwt ){
            token = req.cookies.jwt;
        }
        if(!token){
            return next(new ErrorHandler(" You are not logged in! Please logged in to get the access.",401));
        }
        const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);
        const currentUser = await User.findById(decoded.id);

        if(!currentUser){
            return next(new ErrorHandler("User no longer exists. Please login again"));

        }
         if (currentUser.changedPasswordAfter(decoded.iat)) {
      return next(
        new ErrorHandler(
          "User recently changed password! Please log in again.",
          401,
        ),
      );
    }
     req.user = currentUser;
    next();
  } catch (err) {
    next(err);
  }
};


export const getGoogleLoginPage = async (req, res, next) => {
    if (req.user) return res.redirect('/');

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
    }).toString();

    return res
        .cookie('google_oauth_state', state, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 10 * 60 * 1000,
        })
        .redirect(authorizationUrl.toString());
};

export const googleCallback = async (req, res, next) => {
    try {
        const { code, state, error } = req.query;

        if (error) {
            return next(new ErrorHandler('Google login was cancelled or denied', 401));
        }

        if (!code || !state) {
            return next(new ErrorHandler('Invalid Google login response', 400));
        }

        const savedState = req.cookies?.google_oauth_state;
        if (!savedState || savedState !== state) {
            return next(new ErrorHandler('Invalid or expired Google login state', 400));
        }

        const {
            GOOGLE_CLIENT_ID,
            GOOGLE_CLIENT_SECRET,
            GOOGLE_REDIRECT_URI,
            JWT_SECRET,
        } = process.env;

        if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !GOOGLE_REDIRECT_URI) {
            return next(new ErrorHandler('Google login is not configured', 500));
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
            return next(new ErrorHandler('Unable to authenticate with Google', 401));
        }

        const profileResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
            headers: { Authorization: `Bearer ${tokenData.access_token}` },
        });

        const googleProfile = await profileResponse.json();
        if (!profileResponse.ok || !googleProfile.email) {
            return next(new ErrorHandler('Unable to retrieve Google account information', 401));
        }

        if (googleProfile.verified_email === false) {
            return next(new ErrorHandler('Google email is not verified', 401));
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

        if (!user) {
            return next(new ErrorHandler('Unable to log in the Google account', 401));
        }

        const token = jwt.sign(
            { id: user.id },
            JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRE || '7d' },
        );

        const cookieDays = Number(
            process.env.JWT_COOKIE_EXPIRES_IN || process.env.JWT_COOKIE_EXPIRE || 7,
        );

        res.clearCookie('google_oauth_state', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
        });

        return res
            .status(200)
            .cookie('jwt', token, {
                expires: new Date(Date.now() + cookieDays * 24 * 60 * 60 * 1000),
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
            })
            .redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
    } catch (error) {
        return next(error);
    }
};




