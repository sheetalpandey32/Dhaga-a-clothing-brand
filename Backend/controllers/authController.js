const User = require('../models/user');
const jwt = require('jsonwebtoken');
const ErrorHandler = require('../utils/errorHandler');

const sendToken = (user, statusCode, res) => {
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE || '7d'
    });

    return res.status(statusCode)
        .cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict'
        })
        .json({ success: true, token, user });
};


exports.register = async(req, res, next) => {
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

exports.login = async (req, res, next) => {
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

exports.logout = (req, res) => {
    return res.status(200)
        .cookie('token', '', {
            expires: new Date(0),
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict'
        })
        .json({ success: true, message: 'Logged out successfully' });
};

exports.getUserProfile = (req, res, next) => {
    if (!req.user) {
        return next(new ErrorHandler('User is not authenticated', 401));
    }

    return res.status(200).json({ success: true, user: req.user });
};
