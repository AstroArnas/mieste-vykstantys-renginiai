import Busboy from "busboy";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadMiddleware = (req, res, next) => {
  const contentType = req.headers["content-type"] || "";

  if (!contentType.includes("multipart/form-data")) {
    return res.status(400).json({
      message: "Multipart form data required",
    });
  }

  const busboy = Busboy({
    headers: req.headers,
    limits: {
      fileSize: 5 * 1024 * 1024,
      files: 1,
    },
  });

  const uploadDir = path.join(__dirname, "../uploads");

  fs.mkdirSync(uploadDir, { recursive: true });

  const fields = {};
  let uploadError = null
  let filePromise = Promise.resolve(null);

  busboy.on("field", (name, value) => {
    fields[name] = value;
  });

  busboy.on("file", (name, file, info) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (name !== "image") {
      uploadError = "Invalid file field";
      file.resume();
      return;
    }

    if (!allowedTypes.includes(info.mimeType)) {
      uploadError = "Invalid image type";
      file.resume();
      return;
    }

    const extension = {
      "image/jpeg": ".jpg",
      "image/png": ".png",
      "image/webp": ".webp",
    }[info.mimeType];

    const filename = crypto.randomBytes(16).toString("hex") + extension;

    const filepath = path.join(uploadDir, filename);

    file.on("limit", () => {
      uploadError = "Image exceeds 5MB";
    });

    filePromise = new Promise((resolve, reject) => {
      const output = fs.createWriteStream(filepath);

      file.pipe(output);

      output.on("finish", () => {
        resolve({
          filename,
          path: filepath,
          url: `/uploads/${filename}`,
        });
      });

      output.on("error", reject);
    });
  });

  busboy.on("filesLimit", () => {
    uploadError = "Only one image is allowed";
  });

  busboy.on("error", (error) => {
    next(error);
  });

  busboy.on("close", async () => {
    try {
      const uploadedFile = await filePromise;

      if (uploadError) {
        if (uploadedFile) {
          fs.unlinkSync(uploadedFile.path);
        }

        return res.status(400).json({
          message: uploadError,
        });
      }

      req.body = fields;
      req.file = uploadedFile;

      next();
    } catch (error) {
      next(error);
    }
  });

  req.pipe(busboy);
};

export default uploadMiddleware;
