import fs from "fs";
import path from "path";
import crypto from "crypto";
import multer from "multer";
import ApiError from "../utils/ApiError.js";

export const UPLOAD_DIR = path.resolve("uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB

// Pehle memory mein, bytes check, phir hum khud disk par likhte hain
const uploader = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_BYTES, files: 1 },
});

// File ke asli bytes se type pehchano (naam/MIME par bharosa nahi)
const detectType = (buf) => {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buf.length > 12 && buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP") return "webp";
  return null;
};

export const receiveImage = (req, res, next) => {
  uploader.single("image")(req, res, (err) => {
    if (err) {
      if (err.code === "LIMIT_FILE_SIZE") return next(new ApiError(413, "Image must be 2 MB or smaller"));
      return next(new ApiError(400, "Upload failed. Send one image in the 'image' field"));
    }
    if (!req.file) return next(new ApiError(400, "Please choose an image"));

    const type = detectType(req.file.buffer);
    if (!type) return next(new ApiError(415, "Only JPG, PNG or WebP images are allowed"));

    req.imageType = type;
    next();
  });
};

export const saveImage = async (req) => {
  const name = `${crypto.randomUUID()}.${req.imageType}`;
  await fs.promises.writeFile(path.join(UPLOAD_DIR, name), req.file.buffer);
  return name;
};

export const removeImageFile = async (url) => {
  if (!url?.startsWith("/uploads/")) return;
  const file = path.basename(url); // path traversal se bachao
  try {
    await fs.promises.unlink(path.join(UPLOAD_DIR, file));
  } catch {
    /* file pehle se nahi to koi masla nahi */
  }
};