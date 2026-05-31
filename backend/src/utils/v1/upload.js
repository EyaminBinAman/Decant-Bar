const fs = require("fs");
const path = require("path");
const multer = require("multer");

const uploadDirectory = path.join(process.cwd(), "uploads", "images");
const maxImageSizeKb = Number(process.env.IMAGE_MAX_SIZE_KB);

if (!Number.isFinite(maxImageSizeKb) || maxImageSizeKb <= 0) {
  throw new Error("IMAGE_MAX_SIZE_KB is missing or invalid in the environment variables.");
}

if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, uploadDirectory);
  },
  filename: (_req, file, callback) => {
    const extension = path.extname(file.originalname || "").toLowerCase();
    const safeName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`;

    callback(null, safeName);
  },
});

const fileFilter = (_req, file, callback) => {
  if (file.mimetype?.startsWith("image/")) {
    callback(null, true);
    return;
  }

  callback(new Error("Only image files are allowed."));
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: maxImageSizeKb * 1024,
  },
});

const singleImageUpload = (fieldName) => upload.single(fieldName);
const multipleImageUpload = (fieldName, maxCount = 10) => upload.array(fieldName, maxCount);
const imageFieldsUpload = (fields) => upload.fields(fields);

module.exports = {
  singleImageUpload,
  multipleImageUpload,
  imageFieldsUpload,
};
