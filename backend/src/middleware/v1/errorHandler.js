const multer = require("multer");

const errorHandler = (error, _req, res, _next) => {
  const normalizedError = error;

  if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
    normalizedError.statusCode = 400;
    normalizedError.message = `Image size cannot exceed ${process.env.IMAGE_MAX_SIZE_KB}kb.`;
  }

  const statusCode = normalizedError.statusCode || 500;

  if (process.env.NODE_ENV === "development") {
    console.error("Backend error:", {
      message: normalizedError.message,
      statusCode,
      stack: normalizedError.stack,
    });
  }

  res.status(statusCode).json({
    success: false,
    message: normalizedError.message || "Internal server error",
    stack: process.env.NODE_ENV === "development" ? normalizedError.stack : undefined,
  });
};

module.exports = errorHandler;
