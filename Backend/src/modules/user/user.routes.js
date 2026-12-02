
import { Router } from "express";

import authMiddleware from "../../middlewares/auth.middleware.js";
import validate from "../../middlewares/validate.middleware.js";
import { uploadProfileImage } from "../../middlewares/upload.middleware.js";

import {
  updateProfileSchema,
  changePasswordSchema
} from "./user.validator.js";

import {
  getProfile,
  updateProfile,
  deleteProfileImage,
  changePassword
} from "./user.controller.js";

const router = Router();

router.use(authMiddleware);

router.get("/me", getProfile);

router.patch(
  "/me",
  uploadProfileImage.single("profileImage"),
  validate(updateProfileSchema),
  updateProfile
);

router.patch(
  "/me/change-password",
  validate(changePasswordSchema),
  changePassword
);

router.delete("/me/profile-image", deleteProfileImage);

export default router;
