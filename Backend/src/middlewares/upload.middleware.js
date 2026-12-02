import fs from "fs";
import os from "os";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import multer from "multer";
import env from "../config/env.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const UPLOADS_ROOT = process.env.VERCEL
  ? path.join(os.tmpdir(), "uploads")
  : path.resolve(__dirname, "../../uploads");

export const PROFILE_IMAGES_DIR = path.join(UPLOADS_ROOT, "profile-images");

const isSupabaseStorageEnabled = Boolean(
  env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY
);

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

const createUniqueFilename = (file) => {
  const ext =
    MIME_TO_EXT[file.mimetype] ||
    path.extname(file.originalname).toLowerCase() ||
    ".jpg";
  return `profile-${Date.now()}-${crypto.randomUUID()}${ext}`;
};

const storage = isSupabaseStorageEnabled
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (req, file, cb) => {
        fs.mkdirSync(PROFILE_IMAGES_DIR, { recursive: true });
        cb(null, PROFILE_IMAGES_DIR);
      },
      filename: (req, file, cb) => {
        cb(null, createUniqueFilename(file));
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

const ensureSupabaseBucket = async (supabaseUrl, serviceKey, bucket) => {
  await fetch(`${supabaseUrl}/storage/v1/bucket`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${serviceKey}`,
      apikey: serviceKey,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      id: bucket,
      name: bucket,
      public: true
    })
  });
};

export const persistUploadedProfileImage = async (file) => {
  if (!file) {
    return null;
  }

  if (!isSupabaseStorageEnabled) {
    return toProfileImageUrl(file.filename);
  }

  const supabaseUrl = env.SUPABASE_URL.replace(/\/+$/, "");
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = env.SUPABASE_STORAGE_BUCKET;
  const objectName = createUniqueFilename(file);

  const uploadObject = () =>
    fetch(`${supabaseUrl}/storage/v1/object/${bucket}/${objectName}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
        "Content-Type": file.mimetype,
        "x-upsert": "true"
      },
      body: file.buffer
    });

  let response = await uploadObject();

  if (response.status === 404 || response.status === 400) {
    const bodyText = await response.text();
    if (bodyText.toLowerCase().includes("bucket")) {
      await ensureSupabaseBucket(supabaseUrl, serviceKey, bucket);
      response = await uploadObject();
    } else {
      throw new Error(`Supabase Storage upload failed: ${bodyText}`);
    }
  }

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Supabase Storage upload failed: ${errorText}`);
  }

  return `${supabaseUrl}/storage/v1/object/public/${bucket}/${objectName}`;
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

  if (isSupabaseStorageEnabled) {
    const supabaseUrl = env.SUPABASE_URL.replace(/\/+$/, "");
    const bucket = env.SUPABASE_STORAGE_BUCKET;
    const publicPrefix = `${supabaseUrl}/storage/v1/object/public/${bucket}/`;

    if (profileImageUrl.startsWith(publicPrefix)) {
      const objectPath = profileImageUrl.slice(publicPrefix.length);
      try {
        await fetch(`${supabaseUrl}/storage/v1/object/${bucket}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
            apikey: env.SUPABASE_SERVICE_ROLE_KEY,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ prefixes: [objectPath] })
        });
      } catch (error) {
        console.error("Failed to remove image from Supabase Storage:", error);
      }
      return;
    }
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
