
import jwt from "jsonwebtoken";
import crypto from "crypto";
import env from "../config/env.js";

export const generateAccessToken = (userId) => {
  return jwt.sign(
    { sub: userId },
    env.JWT_ACCESS_SECRET,
    {
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
      issuer: "mini-issue-tracker",
      audience: "mini-issue-tracker-client"
    }
  );
};

export const verifyAccessToken = (token) => {
  return jwt.verify(token, env.JWT_ACCESS_SECRET, {
    issuer: "mini-issue-tracker",
    audience: "mini-issue-tracker-client"
  });
};

export const generateRandomToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

export const hashRandomToken = (token) => {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
};
