
import bcrypt from "bcrypt";
import prisma from "../../config/database.js";
import env from "../../config/env.js";

const userProfileSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  profileImage: true,
  isEmailVerified: true,
  emailVerifiedAt: true,
  createdAt: true,
  updatedAt: true
};

export const getUserProfile = async (userId) => {
  return prisma.user.findUnique({
    where: { id: userId },
    select: userProfileSelect
  });
};

export const updateUserProfile = async (userId, data) => {
  const existingUser = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      profileImage: true
    }
  });

  if (!existingUser) {
    return {
      error: "User not found",
      statusCode: 404
    };
  }

  const updateData = {};

  if (data.name !== undefined) {
    updateData.name = data.name;
  }

  if (data.phone !== undefined) {
    updateData.phone = data.phone;
  }

  if (data.profileImage !== undefined) {
    updateData.profileImage = data.profileImage;
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: updateData,
    select: userProfileSelect
  });

  return {
    user,
    previousProfileImage: existingUser.profileImage
  };
};

export const removeUserProfileImage = async (userId) => {
  const existingUser = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      profileImage: true
    }
  });

  if (!existingUser) {
    return {
      error: "User not found",
      statusCode: 404
    };
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      profileImage: null
    },
    select: userProfileSelect
  });

  return {
    user,
    previousProfileImage: existingUser.profileImage
  };
};

export const changeUserPassword = async (
  userId,
  { currentPassword, newPassword }
) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      password: true
    }
  });

  if (!user) {
    return {
      error: "User not found",
      statusCode: 404
    };
  }

  const isCurrentPasswordValid = await bcrypt.compare(
    currentPassword,
    user.password
  );

  if (!isCurrentPasswordValid) {
    return {
      error: "Current password is incorrect",
      statusCode: 400
    };
  }

  const hashedPassword = await bcrypt.hash(newPassword, env.BCRYPT_SALT_ROUNDS);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword }
    }),
    prisma.refreshToken.updateMany({
      where: {
        userId,
        revokedAt: null
      },
      data: { revokedAt: new Date() }
    })
  ]);

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  };
};

