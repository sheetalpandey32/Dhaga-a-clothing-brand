import { User } from '../models/user.js';
import ErrorHandler from '../utils/errorHandler.js';
import sendToken from '../utils/sendToken.js';
import jwt from 'jsonwebtoken';
import { promisify } from 'utils';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';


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

//update password

export const updatePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword, newPasswordConfirm } = req.body;

    if (!oldPassword || !newPassword || !newPasswordConfirm) {
      return next(new ErrorHandler("Please fill all fields", 400));
    }

    if (newPassword !== newPasswordConfirm) {
      return next(new ErrorHandler("New passwords do not match", 400));
    }

    if (newPassword.length < 6) {
      return next(new ErrorHandler("Password must be at least 6 characters", 400));
    }

    const user = await User.findById(req.user.id).select("+password");

    if (!user) {
      return next(new ErrorHandler("User not found", 404));
    }

    const isMatched = await user.correctPassword(oldPassword, user.password);

    if (!isMatched) {
      return next(new ErrorHandler("Old password is incorrect", 400));
    }

    user.password = newPassword;
    user.passwordConfirm = newPasswordConfirm;

    await user.save();

    sendToken(user, 200, res);
  } catch (err) {
    next(err);
  }
};

//forgot password
export const forgetPassword = async (req,res,next)=> {
    try{
        const { email } = req.body;
        if(!email ){
            return next (new ErrorHandler("Please enter your email",400));

        }
        const user = await User.findOne({email});
        if(!user){
            return next (new ErrorHandler("There is no user with that email"));
        }
        const resetToken = user.createPasswordResetToken();
        await user.save({ validateBeforeSave: false });

        const resetURL = `${process.env.FRONTEND_URL}/users/resetPassword/${resetToken}`;

       try {
         await new Email(user, resetURL).sendPasswordReset();
          res.status(200).json({
          status: "success",
           message: "Token sent to email!",
         });
        } catch (err) {
         user.passwordResetToken = undefined;
         user.passwordResetExpires = undefined;
          await user.save({ validateBeforeSave: false });

         return next(new ErrorHandler("There was an error sending the email. Try again later.", 500));
        }

    } catch (err) {
    next(err);
  }
}

// reset password
export const resetPassword = async (req, res, next) => {
    try {
        const { token } = req.params;
        const { password, passwordConfirm } = req.body;

        if (!password || !passwordConfirm) {
            return next(new ErrorHandler('Please provide password and password confirmation', 400));
        }

        if (password !== passwordConfirm) {
            return next(new ErrorHandler('Password and confirm password do not match', 400));
        }

        if (password.length < 6) {
            return next(new ErrorHandler('The minimum length of a password should be 6', 400));
        }

        const resetToken = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        const user = await User.findOne({
            passwordResetToken: resetToken,
            passwordResetExpires: { $gt: Date.now() },
        });

        if (!user) {
            return next(new ErrorHandler('Token is invalid or has expired', 400));
        }

        user.password = password;
        user.passwordConfirm = passwordConfirm;
        user.passwordResetToken = undefined;
        user.passwordResetExpires = undefined;

        await user.save();

        return sendToken(user, 200, res);
    } catch (err) {
        return next(err);
    }
};
