import { User } from '../models/user.js';
import ErrorHandler from '../utils/errorHandler.js';
import sendToken from '../utils/sendToken.js';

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

        if (password.length < 6) {
            return next(new ErrorHandler('The minimum length of a password should be 6', 400));
        }

        const existingUser = await User.findByEmail(email);
        if (existingUser) {
            return next(new ErrorHandler('Email already exists', 400));
        }

        // User.create expects confirmPassword and hashes the password itself
        const user = await User.create({ name, email, password, confirmPassword });
        return sendToken(user, 201, res);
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

        return sendToken(user, 200, res);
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