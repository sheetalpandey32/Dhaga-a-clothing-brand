const express = require("express");
const authController = require('../controllers/authController');
const router = express.Router();

const createToken = (user) =>
  jwt.sign(
    { id: user._id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );

router.post("/login",authController.login);
router.get('/logout',authController.logout);
router.post("/register",authController.register);



module.exports = router;
