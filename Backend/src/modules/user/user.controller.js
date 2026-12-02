

import {
  getUserProfile,
  updateUserProfile,
  removeUserProfileImage,
  changeUserPassword
} from "./user.service.js";
import {
  persistUploadedProfileImage,
  removeUploadedFile,
  removeProfileImageByUrl
} from "../../middlewares/upload.middleware.js";
import { sendEmail } from "../../services/email.service.js";
import { passwordChangedTemplate } from "../../utils/emailTemplates.js";

export const getProfile = async (req, res) => {
  try {
    const user = await getUserProfile(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile fetched successfully",
      data: { user }
    });
  } catch (error) {
    console.error("Get profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch profile"
    });
  }
};

export const updateProfile = async (req, res) => {
  let uploadedImageUrl = null;

  try {
    if (req.file) {
      uploadedImageUrl = await persistUploadedProfileImage(req.file);
    }

    const payload = {
      ...req.validatedBody,
      ...(uploadedImageUrl && { profileImage: uploadedImageUrl })
    };

    const result = await updateUserProfile(req.user.id, payload);

    if (result.error) {
      await removeUploadedFile(req.file?.path);
      await removeProfileImageByUrl(uploadedImageUrl);
      return res.status(result.statusCode || 400).json({
        success: false,
        message: result.error
      });
    }

    if (req.file && result.previousProfileImage) {
      await removeProfileImageByUrl(result.previousProfileImage);
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: { user: result.user }
    });
  } catch (error) {
    await removeUploadedFile(req.file?.path);
    await removeProfileImageByUrl(uploadedImageUrl);
    console.error("Update profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update profile"
    });
  }
};

export const deleteProfileImage = async (req, res) => {
  try {
    const result = await removeUserProfileImage(req.user.id);

    if (result.error) {
      return res.status(result.statusCode || 404).json({
        success: false,
        message: result.error
      });
    }

    if (result.previousProfileImage) {
      await removeProfileImageByUrl(result.previousProfileImage);
    }

    return res.status(200).json({
      success: true,
      message: "Profile image removed successfully",
      data: { user: result.user }
    });
  } catch (error) {
    console.error("Delete profile image error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to remove profile image"
    });
  }
};

export const changePassword = async (req, res) => {
  try {
    const result = await changeUserPassword(req.user.id, req.validatedBody);

    if (result.error) {
      return res.status(result.statusCode || 400).json({
        success: false,
        message: result.error
      });
    }

    try {
      await sendEmail({
        to: result.user.email,
        subject: "Your password has been changed",
        html: passwordChangedTemplate(result.user.name)
      });
    } catch (emailError) {
      console.error("Change password notification email error:", emailError);
    }

    return res.status(200).json({
      success: true,
      message: "Password changed successfully. Please log in again."
    });
  } catch (error) {
    console.error("Change password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to change password"
    });
  }
};
