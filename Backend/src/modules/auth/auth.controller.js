

import {
  registerUser,
  loginUser,
  logoutUser,
  refreshUserSession,
  verifyUserEmail,
  resendVerificationToken,
  requestPasswordReset,
  resetUserPassword
} from "./auth.service.js";

import {
  generateAccessToken
} from "../../utils/token.js";

import {
  emailVerificationTemplate,
  passwordResetTemplate,
  passwordChangedTemplate
} from "../../utils/emailTemplates.js";

import { sendEmail } from "../../services/email.service.js";
import env from "../../config/env.js";
import {
  persistUploadedProfileImage,
  removeProfileImageByUrl,
  removeUploadedFile
} from "../../middlewares/upload.middleware.js";

const refreshCookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/api/auth"
};

const clearRefreshCookie = (res) => {
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: env.NODE_ENV === "production" ? "none" : "lax",
    path: "/api/auth"
  });
};

export const register = async (req, res) => {
  let profileImage = null;

  try {
    const { name, email, password, phone } = req.validatedBody;
    profileImage = req.file
      ? await persistUploadedProfileImage(req.file)
      : null;

    const result = await registerUser({
      name,
      email,
      password,
      phone,
      profileImage
    });

    if (result.error) {
      await removeUploadedFile(req.file?.path);
      await removeProfileImageByUrl(profileImage);
      return res.status(409).json({
        success: false,
        message: result.error
      });
    }

    const verificationUrl =
      `${env.FRONTEND_URL}/verify-email?token=${encodeURIComponent(result.verificationToken)}`;

    try {
      await sendEmail({
        to: result.user.email,
        subject: "Verify your email address",
        html: emailVerificationTemplate(
          result.user.name,
          verificationUrl
        )
      });

      return res.status(201).json({
        success: true,
        message: "Registration successful. Please check your email to verify your account.",
        data: {
          user: result.user,
          emailSent: true
        }
      });

    } catch (emailError) {
      console.error("Registration email error:", emailError);

      return res.status(201).json({
        success: true,
        message: "Your account has been created, but we could not send the verification email. Please try again later.",
        data: {
          user: result.user,
          emailSent: false
        }
      });
    }

  } catch (error) {
    await removeUploadedFile(req.file?.path);
    await removeProfileImageByUrl(profileImage);
    console.error("Register error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to register your account"
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.validatedBody;

    const result = await loginUser({ email, password });

    if (result.error) {
      return res.status(result.unverified ? 403 : 401).json({
        success: false,
        message: result.error
      });
    }

    const accessToken = generateAccessToken(result.user.id);

    res.cookie("refreshToken", result.refreshToken, refreshCookieOptions);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: result.user,
        accessToken
      }
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to log in"
    });
  }
};

export const logout = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    await logoutUser(refreshToken);
    clearRefreshCookie(res);

    return res.status(200).json({
      success: true,
      message: "Logout successful"
    });
  } catch (error) {
    console.error("Logout error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to log out"
    });
  }
};

export const refreshToken = async (req, res) => {
  try {
    const oldRefreshToken = req.cookies.refreshToken;

    const result = await refreshUserSession(oldRefreshToken);

    if (result.error) {
      clearRefreshCookie(res);

      return res.status(401).json({
        success: false,
        message: result.error
      });
    }

    const accessToken = generateAccessToken(result.userId);

    res.cookie("refreshToken", result.refreshToken, refreshCookieOptions);

    return res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      data: { accessToken }
    });
  } catch (error) {
    console.error("Refresh token error:", error);

    clearRefreshCookie(res);

    return res.status(500).json({
      success: false,
      message: "Unable to refresh token"
    });
  }
};

export const verifyEmail = async (req, res) => {
  try {
    const { token } = req.validatedQuery;

    const result = await verifyUserEmail(token);

    if (result.error) {
      return res.status(400).json({
        success: false,
        message: result.error
      });
    }

    return res.status(200).json({
      success: true,
      message: "Email verified successfully. You can now log in."
    });
  } catch (error) {
    console.error("Email verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify email"
    });
  }
};

export const resendVerificationEmail = async (req, res) => {
  try {
    const { email } = req.validatedBody;

    const result = await resendVerificationToken(email);

    if (result.user && result.verificationToken) {
      const verificationUrl =
        `${env.FRONTEND_URL}/verify-email?token=${result.verificationToken}`;

      await sendEmail({
        to: result.user.email,
        subject: "Verify your email address",
        html: emailVerificationTemplate(
          result.user.name,
          verificationUrl
        )
      });
    }

    return res.status(200).json({
      success: true,
      message: "If the account needs verification, an email has been sent."
    });
  } catch (error) {
    console.error("Resend verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to resend verification email"
    });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.validatedBody;

    const result = await requestPasswordReset(email);

    if (result.user && result.resetToken) {
      const resetUrl =
        `${env.FRONTEND_URL}/reset-password?token=${result.resetToken}`;

      await sendEmail({
        to: result.user.email,
        subject: "Reset your password",
        html: passwordResetTemplate(result.user.name, resetUrl)
      });
    }

    return res.status(200).json({
      success: true,
      message: "If an account exists with this email, a password reset link has been sent."
    });
  } catch (error) {
    console.error("Forgot password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process password reset request"
    });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.validatedBody;

    const result = await resetUserPassword({ token, password });

    if (result.error) {
      return res.status(400).json({
        success: false,
        message: result.error
      });
    }

    clearRefreshCookie(res);

    const user = await (await import("../../config/database.js")).default.user.findUnique({
      where: { id: result.userId },
      select: { name: true, email: true }
    });

    if (user) {
      await sendEmail({
        to: user.email,
        subject: "Your password has been changed",
        html: passwordChangedTemplate(user.name)
      });
    }

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. Please log in again."
    });
  } catch (error) {
    console.error("Reset password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reset password"
    });
  }
};
