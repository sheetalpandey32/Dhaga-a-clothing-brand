import express from 'express';
import * as authController from '../controllers/authController.js';

const router = express.Router();

router.get('/auth/google/', authController.getGoogleLoginPage);
router.get('/google/callback', authController.googleCallback); // was missing
    
router.post('/login', authController.login);
router.get('/logout', authController.logout);
router.post('/register', authController.register);
router.get('/me', authController.protect, authController.getUserProfile); // added protect

export default router;