import * as User from '../models/user.js';
import ErrorHandler from '../utils/errorHandler.js'
import sendToken from  '../utils/sendToken.js';

export const register = async(req, res, next) => {
    try {
        const required = ["name", "email", "password", "confirmPassword" ];

        if (required.some(field => !req.body[field])) {
            return next(new ErrorHandler("Please fill all the required fields"));
        }

        if (req.body.password !== req.body.confirmPassword) {
            return next(new ErrorHandler("Password and confirm password do not match"));
        }
        if(req.body.password.length <6 ){
            return next(new ErrorHandler("The minimum length of a password should be 6"));
        }
        const existingUser = await User.findOne({ email: req.body.email });
        if(existingUser){
            return next(new ErrorHandler("Email already exists", 400));
        }

        const user = await User.create(req.body);
        sendToken(user, 201, res);
        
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

        const user = await User.findOne({ email }).select('+password');
        if (!user || !(await user.comparePassword(password))) {
            return next(new ErrorHandler('Invalid email or password', 401));
        }

        return sendToken(user, 200, res);
    } catch (error) {
        return next(error);
    }
};

export const logout = (req, res, ) => {
    return res.status(200)
        .cookie("jwt", '', {
            expires: new Date(Date.now()),
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict'
        })
        .json({ 
            success: true,
            message: 'Logged out successfully'
         });
};

export const getUserProfile = (req, res, next) => {
    const user =  User.findById(req.user.id);
    if (!user) {
        return next(new ErrorHandler('User is not authenticated', 401));
    }

    return res.status(200).json({ success: true, user: req.user });
};
