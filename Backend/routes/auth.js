import express from 'express';
import * as authController from '../controllers/authController.js';
import { protect, restrictTo } from '../middlewares/authRoles.js';

const router = express.Router();

// Google OAuth: browser navigates to /google, Google redirects back to /google/callback
router.get('/google', authController.googleLogin);
router.get('/auth/google', authController.googleLogin); // legacy alias
router.get('/google/callback', authController.googleCallback);

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/logout', authController.logout);
router.get('/me', protect, authController.getUserProfile);

router.post("/admin/login", authController.adminLogin);
router.post("/admin/logout", authController.adminLogout);

// admin only: list of registered users
router.get('/admin/all', protect, restrictTo('admin'), authController.getAllUsers);

export default router;