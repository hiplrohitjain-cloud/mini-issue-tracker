
import { Router } from "express";

import validate from "../../middlewares/validate.middleware.js";
import { authLimiter } from "../../middlewares/rateLimit.middleware.js";
import { uploadProfileImage } from "../../middlewares/upload.middleware.js";

import {
  registerSchema,
  loginSchema,
  emailSchemaRequest,
  verifyEmailSchema,
  resetPasswordSchema
} from "./auth.validator.js";


import {
  register,
  login,
  logout,
  refreshToken,
  verifyEmail,
  resendVerificationEmail,
  forgotPassword,
  resetPassword
} from "./auth.controller.js";

const router = Router();

router.post(
  "/register",
  authLimiter,
  uploadProfileImage.single("profileImage"),
  validate(registerSchema),
  register
);

router.post(
  "/login",
  authLimiter,
  validate(loginSchema),
  login
);

router.post("/logout", logout);

router.post("/refresh-token", refreshToken);

router.get(
  "/verify-email",
  validate(verifyEmailSchema),
  verifyEmail
);

router.post(
  "/resend-verification",
  authLimiter,
  validate(emailSchemaRequest),
  resendVerificationEmail
);

router.post(
  "/forgot-password",
  authLimiter,
  validate(emailSchemaRequest),
  forgotPassword
);

router.post(
  "/reset-password",
  authLimiter,
  validate(resetPasswordSchema),
  resetPassword
);

export default router;
