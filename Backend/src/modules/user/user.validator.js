
import { z } from "zod";
import {
  nameSchema,
  passwordSchema,
  phoneSchema
} from "../auth/auth.validator.js";

export const updateProfileSchema = z
  .object({
    body: z.object({
      name: nameSchema.optional(),
      phone: phoneSchema.optional()
    }),
    file: z.any().optional()
  })
  .refine(
    (data) =>
      Object.values(data.body).some((value) => value !== undefined) ||
      Boolean(data.file),
    {
      message: "At least one field or profile image is required",
      path: ["body"]
    }
  );

export const changePasswordSchema = z
  .object({
    body: z.object({
      currentPassword: z.string().min(1, "Current password is required"),
      newPassword: passwordSchema,
      confirmPassword: z.string().min(1, "Confirm password is required")
    })
  })
  .refine((data) => data.body.newPassword === data.body.confirmPassword, {
    message: "New password and confirm password do not match",
    path: ["body", "confirmPassword"]
  })
  .refine((data) => data.body.currentPassword !== data.body.newPassword, {
    message: "New password must be different from current password",
    path: ["body", "newPassword"]
  });
