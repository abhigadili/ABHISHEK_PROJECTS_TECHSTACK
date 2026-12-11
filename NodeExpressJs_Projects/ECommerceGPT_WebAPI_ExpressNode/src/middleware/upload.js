/** File upload validation with Multer: memory storage (so the storage driver decides where bytes go), MIME + extension allow-list, size caps. */
import multer from "multer";
import path from "node:path";
import { BadRequestError } from "../errors/AppError.js";

const IMAGE_MIME = new Map([
  ["image/jpeg", [".jpg", ".jpeg"]],
  ["image/png", [".png"]],
  ["image/webp", [".webp"]],
  ["image/gif", [".gif"]],
]);
const imageFilter = (_req, file, cb) => {
  const exts = IMAGE_MIME.get(file.mimetype);
  if (!exts || !exts.includes(path.extname(file.originalname).toLowerCase()))
    return cb(
      new BadRequestError("Only JPEG, PNG, WebP or GIF images are allowed"),
    );
  cb(null, true);
};
export const uploadImages = (field = "images", max = 8, maxMb = 5) =>
  multer({
    storage: multer.memoryStorage(),
    fileFilter: imageFilter,
    limits: { fileSize: maxMb * 1024 * 1024, files: max },
  }).array(field, max);
export const uploadImage = (field = "image", maxMb = 5) =>
  multer({
    storage: multer.memoryStorage(),
    fileFilter: imageFilter,
    limits: { fileSize: maxMb * 1024 * 1024, files: 1 },
  }).single(field);
/** Magic-byte check: the declared MIME type must match the real content (defends against renamed files). */
export function sniffImage(buf) {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8) return "image/jpeg";
  if (
    buf
      .subarray(0, 8)
      .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  )
    return "image/png";
  if (
    buf.subarray(0, 4).toString() === "RIFF" &&
    buf.subarray(8, 12).toString() === "WEBP"
  )
    return "image/webp";
  if (buf.subarray(0, 3).toString() === "GIF") return "image/gif";
  return null;
}
