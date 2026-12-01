
import prisma from "../config/database.js";
import {
  generateRandomToken,
  hashRandomToken
} from "../utils/token.js";

export const createEmailVerificationToken = async (userId) => {
  const token = generateRandomToken();
  const tokenHash = hashRandomToken(token);

  await prisma.emailVerificationToken.deleteMany({
    where: { userId, usedAt: null }
  });

  await prisma.emailVerificationToken.create({
    data: {
      userId,
      tokenHash,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    }
  });

  return token;
};

export const createPasswordResetToken = async (userId) => {
  const token = generateRandomToken();
  const tokenHash = hashRandomToken(token);

  await prisma.passwordResetToken.deleteMany({
    where: { userId, usedAt: null }
  });

  await prisma.passwordResetToken.create({
    data: {
      userId,
      tokenHash,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000)
    }
  });

  return token;
};

export const createRefreshToken = async (userId) => {
  const token = generateRandomToken();
  const tokenHash = hashRandomToken(token);

  await prisma.refreshToken.create({
    data: {
      userId,
      tokenHash,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    }
  });

  return token;
};
