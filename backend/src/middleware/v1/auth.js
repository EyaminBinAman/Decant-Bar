const jwt = require("jsonwebtoken");
const User = require("../../models/v1/User");

const protect = async (req, _res, next) => {
  try {
    const token = req.cookies.accessToken;

    if (!token) {
      const error = new Error("Authentication required.");
      error.statusCode = 401;
      throw error;
    }

    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user) {
      const error = new Error("User not found for this token.");
      error.statusCode = 401;
      throw error;
    }

    if (!user.isActive) {
      const error = new Error("This account is currently inactive.");
      error.statusCode = 403;
      throw error;
    }

    req.user = user;
    next();
  } catch (error) {
    if (!error.statusCode) {
      error.statusCode = 401;
      error.message = "Invalid or expired token.";
    }

    next(error);
  }
};

const authorize = (...roles) => (req, _res, next) => {
  if (!req.user) {
    const error = new Error("Authentication required before authorization.");
    error.statusCode = 401;
    return next(error);
  }

  if (!roles.includes(req.user.role)) {
    const error = new Error("You do not have permission to access this resource.");
    error.statusCode = 403;
    return next(error);
  }

  return next();
};

module.exports = {
  protect,
  authorize,
};
