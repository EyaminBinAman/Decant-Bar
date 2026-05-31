const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
const path = require("path");
const apiV1Router = require("./routes/v1");
const notFound = require("./middleware/v1/notFound");
const errorHandler = require("./middleware/v1/errorHandler");

const app = express();
const allowedOrigins = [process.env.CLIENT_URL, process.env.ADMIN_URL].filter(Boolean);

if (!allowedOrigins.length) {
  throw new Error("CLIENT_URL and ADMIN_URL are missing in the environment variables.");
}

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Origin is not allowed by CORS"));
    },
    credentials: true,
  }),
);
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "The Decant Bar backend is running.",
  });
});

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.use("/api/v1", apiV1Router);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
