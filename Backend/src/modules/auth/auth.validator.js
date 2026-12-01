
import { z } from "zod";

export const nameSchema = z
  .string()
  .trim()
  .min(2, "Name must contain at least 2 characters")
  .max(100, "Name is too long");

export const emailSchema = z
  .string()
  .trim()
  .email("Please enter a valid email address")
  .transform((value) => value.toLowerCase());

export const passwordSchema = z
  .string()
  .min(8, "Password must contain at least 8 characters")
  .max(72, "Password is too long");

export const phoneSchema = z
  .string({
    error: (issue) =>
      issue.input === undefined
        ? "Phone number is required"
        : "Phone number must be a string"
  })
  .trim()
  .min(7, "Phone number must contain at least 7 characters")
  .max(20, "Phone number is too long")
  .regex(/^[+]?[\d\s()-]{7,20}$/, "Please enter a valid phone number");

export const registerSchema = z.object({
  body: z.object({
    name: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    phone: phoneSchema
  })
});

export const loginSchema = z.object({
  body: z.object({
    email: emailSchema,
    password: z.string().min(1, "Password is required")
  })
});

export const emailSchemaRequest = z.object({
  body: z.object({
    email: emailSchema
  })
});

export const verifyEmailSchema = z.object({
  query: z.object({
    token: z.string().min(1, "Verification token is required")
  })
});

export const resetPasswordSchema = z.object({
  body: z.object({
    token: z.string().min(1, "Reset token is required"),
    password: passwordSchema
  })
});
