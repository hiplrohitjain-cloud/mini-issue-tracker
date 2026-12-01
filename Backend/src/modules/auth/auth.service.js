
import bcrypt from "bcrypt";

import prisma from "../../config/database.js";
import env from "../../config/env.js";

import {
  hashRandomToken
} from "../../utils/token.js";

import {
  createRefreshToken,
  createEmailVerificationToken,
  createPasswordResetToken
} from "../../services/token.service.js";

export const registerUser = async ({
  name,
  email,
  password,
  phone,
  profileImage
}) => {
  const existingUser = await prisma.user.findUnique({
    where: { email }
  });

  if (existingUser) {
    return {
      error: "An account with this email already exists"
    };
  }

  const hashedPassword = await bcrypt.hash(
    password,
    env.BCRYPT_SALT_ROUNDS
  );

  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      phone: phone ?? null,
      profileImage: profileImage ?? null
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      profileImage: true,
      isEmailVerified: true,
      createdAt: true
    }
  });

  const verificationToken = await createEmailVerificationToken(user.id);

  return { user, verificationToken };
};

export const loginUser = async ({ email, password }) => {
  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user) {
    return { error: "Invalid email or password" };
  }

  const passwordMatches = await bcrypt.compare(
    password,
    user.password
  );

  if (!passwordMatches) {
    return { error: "Invalid email or password" };
  }

  if (!user.isEmailVerified) {
    return {
      error: "Please verify your email address before logging in",
      unverified: true
    };
  }

  const refreshToken = await createRefreshToken(user.id);

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      profileImage: user.profileImage,
      isEmailVerified: user.isEmailVerified
    },
    refreshToken
  };
};

export const logoutUser = async (refreshToken) => {
  if (!refreshToken) {
    return;
  }

  const tokenHash = hashRandomToken(refreshToken);

  await prisma.refreshToken.updateMany({
    where: {
      tokenHash,
      revokedAt: null
    },
    data: {
      revokedAt: new Date()
    }
  });
};

export const refreshUserSession = async (oldRefreshToken) => {
  if (!oldRefreshToken) {
    return { error: "Refresh token is required" };
  }

  const oldTokenHash = hashRandomToken(oldRefreshToken);

  const storedToken = await prisma.refreshToken.findUnique({
    where: { tokenHash: oldTokenHash },
    include: { user: true }
  });

  if (!storedToken) {
    return { error: "Invalid refresh token" };
  }

  if (storedToken.revokedAt) {
    // Revoke other active sessions if a revoked token is reused.
    await prisma.refreshToken.updateMany({
      where: {
        userId: storedToken.userId,
        revokedAt: null
      },
      data: {
        revokedAt: new Date()
      }
    });

    return { error: "Refresh token has already been used" };
  }

  if (storedToken.expiresAt <= new Date()) {
    return { error: "Refresh token has expired" };
  }

  if (!storedToken.user.isEmailVerified) {
    return { error: "Email address is not verified" };
  }

  // Rotate the refresh token: revoke the old one and create a new one.
  const newRefreshToken = await createRefreshToken(storedToken.userId);

  await prisma.refreshToken.update({
    where: { id: storedToken.id },
    data: { revokedAt: new Date() }
  });

  return {
    userId: storedToken.userId,
    refreshToken: newRefreshToken
  };
};

export const verifyUserEmail = async (token) => {
  const tokenHash = hashRandomToken(token);

  const storedToken = await prisma.emailVerificationToken.findUnique({
    where: { tokenHash }
  });

  if (!storedToken || storedToken.usedAt) {
    return { error: "Invalid or already used verification link" };
  }

  if (storedToken.expiresAt <= new Date()) {
    return { error: "Verification link has expired" };
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: storedToken.userId },
      data: {
        isEmailVerified: true,
        emailVerifiedAt: new Date()
      }
    }),
    prisma.emailVerificationToken.update({
      where: { id: storedToken.id },
      data: { usedAt: new Date() }
    })
  ]);

  return { success: true };
};

export const resendVerificationToken = async (email) => {
  const user = await prisma.user.findUnique({
    where: { email }
  });

  // Use the same response for unknown and already-verified emails.
  if (!user || user.isEmailVerified) {
    return { success: true };
  }

  const verificationToken = await createEmailVerificationToken(user.id);

  return {
    user,
    verificationToken
  };
};

export const requestPasswordReset = async (email) => {
  const user = await prisma.user.findUnique({
    where: { email }
  });

  // Avoid revealing whether an email address is registered.
  if (!user) {
    return { success: true };
  }

  const resetToken = await createPasswordResetToken(user.id);

  return {
    user,
    resetToken
  };
};

export const resetUserPassword = async ({ token, password }) => {
  const tokenHash = hashRandomToken(token);

  const storedToken = await prisma.passwordResetToken.findUnique({
    where: { tokenHash }
  });

  if (!storedToken || storedToken.usedAt) {
    return { error: "Invalid or already used password reset link" };
  }

  if (storedToken.expiresAt <= new Date()) {
    return { error: "Password reset link has expired" };
  }

  const hashedPassword = await bcrypt.hash(
    password,
    env.BCRYPT_SALT_ROUNDS
  );

  await prisma.$transaction([
    prisma.user.update({
      where: { id: storedToken.userId },
      data: { password: hashedPassword }
    }),
    prisma.passwordResetToken.update({
      where: { id: storedToken.id },
      data: { usedAt: new Date() }
    }),
    prisma.refreshToken.updateMany({
      where: {
        userId: storedToken.userId,
        revokedAt: null
      },
      data: { revokedAt: new Date() }
    })
  ]);

  return { success: true, userId: storedToken.userId };
};
