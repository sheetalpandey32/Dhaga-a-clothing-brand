import express from 'express';
import * as authController from '../controllers/authController.js';
const router = express.Router();

router.post("/login",authController.login);
router.get('/logout',authController.logout);
router.post("/register",authController.register);
router.get('/me',authController.getUserProfile);
router.post("/forgetPassword",authController.forgotPassword);
router.patch("/resetPassword",authController.resetPassword);
router.put(
    "/password/update",
    authController.protect,
    authController.updatePassword,
);

export default router;
