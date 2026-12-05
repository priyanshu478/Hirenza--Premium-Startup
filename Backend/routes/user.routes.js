import express from "express";
import { login, logout, register, resendVerification, updateProfile, uploadProfilePhoto, uploadProfileResume, verifyEmail } from "../controllers/user.controller.js";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import { rawUpload } from "../middlewares/rawUpload.middleware.js";
 
const router = express.Router();

router.route("/register").post(register);
router.route("/resend-verification").post(resendVerification);
router.route("/verify-email").post(verifyEmail);
router.route("/login").post(login);
router.route("/logout").get(logout);
router.route("/profile/update").post(isAuthenticated, updateProfile);
router.route("/profile/photo").post(isAuthenticated, rawUpload("5mb"), uploadProfilePhoto);
router.route("/profile/resume").post(isAuthenticated, rawUpload("10mb"), uploadProfileResume);

export default router;
