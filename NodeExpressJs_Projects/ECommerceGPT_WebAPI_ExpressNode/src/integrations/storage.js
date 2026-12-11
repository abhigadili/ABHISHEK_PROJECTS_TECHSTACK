/**
 * Image storage: Factory + Strategy. `StorageProvider.create()` returns the driver chosen by STORAGE_DRIVER:
 *   local      - writes under uploads/ (served by express.static at /static/uploads) using Node streams
 *   cloudinary - signed upload through the REST API (needs CLOUDINARY_* values; unverified without real credentials)
 */
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { config } from "../config/environment.js";
import crypto from "node:crypto";
import { randomToken } from "../utils/crypto.js";
import { sniffImage } from "../middleware/upload.js";
import { BadRequestError } from "../errors/AppError.js";

const EXT = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};
function verify(file) {
  const real = sniffImage(file.buffer);
  if (!real || real !== file.mimetype)
    throw new BadRequestError(
      "File content does not match its declared image type",
    );
  return real;
}

class LocalStorage {
  root = path.resolve("uploads");
  async save(file, { folder = "misc" } = {}) {
    const mime = verify(file);
    const dir = path.join(this.root, folder);
    await fsp.mkdir(dir, { recursive: true });
    const name = `${Date.now()}-${randomToken(6)}${EXT[mime]}`;
    const full = path.join(dir, name);
    await pipeline(Readable.from(file.buffer), fs.createWriteStream(full)); // Buffer -> Stream -> file
    return {
      url: `${config.publicUrl}/static/uploads/${folder}/${name}`,
      key: `${folder}/${name}`,
      size: file.size,
      mime,
    };
  }
  async remove(key) {
    if (!key) return;
    await fsp.rm(
      path.join(this.root, path.normalize(key).replace(/^(\.\.[/\\])+/, "")),
      { force: true },
    );
  }
}
class CloudinaryStorage {
  async save(file, { folder = "misc" } = {}) {
    const mime = verify(file);
    const { cloudName, apiKey, apiSecret } = config.storage.cloudinary;
    const timestamp = Math.floor(Date.now() / 1000);
    const toSign = `folder=ecommerce-gpt/${folder}&timestamp=${timestamp}${apiSecret}`;
    const form = new FormData();
    form.append("file", new Blob([file.buffer], { type: mime }), "upload");
    form.append("api_key", apiKey);
    form.append("timestamp", String(timestamp));
    form.append("folder", `ecommerce-gpt/${folder}`);
    form.append(
      "signature",
      crypto.createHash("sha1").update(toSign).digest("hex"),
    ); // Cloudinary default: SHA-1 of the sorted params + secret

    const r = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: "POST",
        body: form,
        signal: AbortSignal.timeout(15000),
      },
    );
    if (!r.ok) throw new Error(`cloudinary upload failed: ${r.status}`);
    const j = await r.json();
    return { url: j.secure_url, key: j.public_id, size: file.size, mime };
  }
  async remove() {
    /* deletion needs a signed destroy call; left to the Cloudinary console */
  }
}
export class StorageProvider {
  static create() {
    return config.storage.driver === "cloudinary" &&
      config.storage.cloudinary.cloudName
      ? new CloudinaryStorage()
      : new LocalStorage();
  }
}
