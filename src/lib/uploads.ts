import "server-only";
import path from "node:path";

/** Where local-development uploads are stored (served by app/media/[...path]). */
export const UPLOAD_DIR = path.join(process.env.LOCAL_DATA_DIR ?? path.join(process.cwd(), ".data"), "uploads");

export const SUBMISSION_TYPES: Record<string, string> = {
  "image/jpeg": "jpg", "image/jpg": "jpg", "image/pjpeg": "jpg", "image/png": "png", "image/webp": "webp",
  "image/heic": "heic", "image/heif": "heif", "image/heic-sequence": "heic", "image/heif-sequence": "heif", "image/avif": "avif", "image/gif": "gif",
};
export const SUBMISSION_MAX_BYTES = 25 * 1024 * 1024;
