
import { Prisma } from "@prisma/client";
import multer from "multer";
import { removeUploadedFile } from "./upload.middleware.js";

const errorMiddleware = async (error, req, res, next) => {
  console.error(error);

  if (req.file?.path) {
    await removeUploadedFile(req.file.path);
  }

  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof multer.MulterError) {
    let message = error.message;
    if (error.code === "LIMIT_FILE_SIZE") {
      message = "Profile image size must not exceed 5MB";
    } else if (error.code === "LIMIT_UNEXPECTED_FILE") {
      message = "Unexpected file field. Use 'profileImage' to upload a profile image";
    }

    return res.status(400).json({
      success: false,
      message
    });
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A record with this value already exists"
      });
    }

    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Requested record was not found"
      });
    }
  }

  const statusCode = error.statusCode || 500;

  return res.status(statusCode).json({
    success: false,
    message:
      process.env.NODE_ENV === "production"
        ? "Something went wrong"
        : error.message || "Internal server error"
  });
};

export default errorMiddleware;
