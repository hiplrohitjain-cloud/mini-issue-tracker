import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import multer from "multer";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const UPLOADS_ROOT = path.resolve(__dirname, "../../uploads");
export const PROFILE_IMAGES_DIR = path.join(UPLOADS_ROOT, "profile-images");

fs.mkdirSync(PROFILE_IMAGES_DIR, { recursive: true });

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif"
]);

const MIME_TO_EXT = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif"
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    fs.mkdirSync(PROFILE_IMAGES_DIR, { recursive: true });
    cb(null, PROFILE_IMAGES_DIR);
  },
  filename: (req, file, cb) => {
    const ext =
      MIME_TO_EXT[file.mimetype] ||
      path.extname(file.originalname).toLowerCase() ||
      ".jpg";
    const uniqueName = `profile-${Date.now()}-${crypto.randomUUID()}${ext}`;
    cb(null, uniqueName);
  }
});

const fileFilter = (req, file, cb) => {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    const error = new Error(
      "Invalid file type. Only JPEG, PNG, WEBP, and GIF images are allowed."
    );
    error.statusCode = 400;
    return cb(error, false);
  }
  cb(null, true);
};

export const uploadProfileImage = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});

export const toProfileImageUrl = (filename) => {
  if (!filename) {
    return null;
  }
  return `/uploads/profile-images/${filename}`;
};

export const removeUploadedFile = async (filePath) => {
  if (!filePath) {
    return;
  }
  try {
    await fs.promises.unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Failed to remove uploaded file:", error);
    }
  }
};

export const removeProfileImageByUrl = async (profileImageUrl) => {
  if (!profileImageUrl || typeof profileImageUrl !== "string") {
    return;
  }

  const prefix = "/uploads/profile-images/";
  if (!profileImageUrl.startsWith(prefix)) {
    return;
  }

  const filename = path.basename(profileImageUrl);
  const fullPath = path.resolve(PROFILE_IMAGES_DIR, filename);

  if (!fullPath.startsWith(PROFILE_IMAGES_DIR)) {
    return;
  }

  await removeUploadedFile(fullPath);
};
