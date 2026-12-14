import { User } from '../models/user.js';
import ErrorHandler from '../utils/errorHandler.js';
import { AUTH_COOKIE, verifyToken } from '../utils/token.js';

const readToken = (req) => {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) return header.slice(7).trim();
  return req.cookies?.[AUTH_COOKIE];
};

/** Requires a valid JWT (httpOnly cookie or Bearer header) and loads req.user from the DB. */
export const protect = async (req, _res, next) => {
  const token = readToken(req);
  if (!token || token === 'null' || token === 'undefined') {
    return next(new ErrorHandler('You are not logged in. Please log in to continue.', 401));
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch {
    return next(new ErrorHandler('Your session has expired. Please log in again.', 401));
  }

  // Always re-read the user so role changes / deletions take effect immediately.
  const user = await User.findById(decoded.id);
  if (!user) {
    return next(new ErrorHandler('This account no longer exists. Please log in again.', 401));
  }

  req.user = user;
  next();
};

export const isAuthenticated = (req, _res, next) => {
  if (!req.user) return next(new ErrorHandler('Authentication required', 401));
  next();
};

export const restrictTo =
  (...roles) =>
  (req, _res, next) => {
    if (!req.user) return next(new ErrorHandler('Authentication required', 401));
    if (!roles.includes(req.user.role)) {
      return next(new ErrorHandler('You do not have permission to access this resource', 403));
    }
    console.log(`req.body: ${JSON.stringify(req.body)}`);
    next();
  };
