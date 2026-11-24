import express from 'express';
import * as authController from '../controllers/authController.js';
const router = express.Router();

router.post("/login",authController.login);
router.get('/logout',authController.logout);
router.post("/register",authController.register);
router.get('/me',authController.getUserProfile);


export default router;
