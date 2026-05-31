const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const resend = require("../../config/resend");
const User = require("../../models/v1/User");
const { ROLE_VALUES, USER_ROLES } = require("../../config/roles");
const {
  buildPasswordResetOtpEmailTemplate,
  buildProfileUpdateOtpEmailTemplate,
  buildVerificationOtpEmailTemplate,
} = require("../../utils/v1/emailTemplates");

const requiredAuthEnvKeys = [
  "JWT_ACCESS_SECRET",
  "JWT_ACCESS_EXPIRES_IN",
  "JWT_REFRESH_SECRET",
  "JWT_REFRESH_EXPIRES_IN",
  "JWT_ACCESS_COOKIE_MAX_AGE",
  "JWT_REFRESH_COOKIE_MAX_AGE",
  "RESEND_FROM_EMAIL",
  "EMAIL_VERIFICATION_OTP_LENGTH",
  "EMAIL_VERIFICATION_OTP_EXPIRES_MINUTES",
  "PASSWORD_RESET_OTP_LENGTH",
  "PASSWORD_RESET_OTP_EXPIRES_MINUTES",
  "PROFILE_UPDATE_OTP_LENGTH",
  "PROFILE_UPDATE_OTP_EXPIRES_MINUTES",
];

requiredAuthEnvKeys.forEach((key) => {
  if (!process.env[key]) {
    throw new Error(`${key} is missing in the environment variables.`);
  }
});

const createAccessToken = (user) =>
  jwt.sign(
    {
      userId: user._id,
      role: user.role,
      email: user.email,
    },
    process.env.JWT_ACCESS_SECRET,
    {
      expiresIn: process.env.JWT_ACCESS_EXPIRES_IN,
    },
  );

const createRefreshToken = (user) =>
  jwt.sign(
    {
      userId: user._id,
      role: user.role,
    },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN,
    },
  );

const getAccessCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: Number(process.env.JWT_ACCESS_COOKIE_MAX_AGE),
});

const getRefreshCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: Number(process.env.JWT_REFRESH_COOKIE_MAX_AGE),
});

const generateOtp = (otpLength) => {
  const min = 10 ** (otpLength - 1);
  const max = 10 ** otpLength - 1;

  return String(crypto.randomInt(min, max + 1));
};

const sendVerificationOtpEmail = async (email, name, otp) => {
  try {
    const emailTemplate = buildVerificationOtpEmailTemplate({
      name,
      otp,
      expiresInMinutes: process.env.EMAIL_VERIFICATION_OTP_EXPIRES_MINUTES,
    });

    const response = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL,
      to: [email],
      subject: emailTemplate.subject,
      html: emailTemplate.html,
      text: emailTemplate.text,
    });

    if (response.error) {
      const error = new Error(response.error.message || "Failed to send verification email.");
      error.statusCode = 400;
      throw error;
    }

    return {
      delivered: true,
      data: response.data,
      otp,
    };
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("Verification email send failed in development:", error.message);

      return {
        delivered: false,
        otp,
        error: error.message,
      };
    }

    error.statusCode = error.statusCode || 500;
    throw error;
  }
};

const issueVerificationOtp = async (user) => {
  const otp = generateOtp(Number(process.env.EMAIL_VERIFICATION_OTP_LENGTH));
  const hashedOtp = await bcrypt.hash(otp, 10);

  user.emailVerificationOtp = hashedOtp;
  user.emailVerificationOtpExpiresAt = new Date(
    Date.now() + Number(process.env.EMAIL_VERIFICATION_OTP_EXPIRES_MINUTES) * 60 * 1000,
  );

  await user.save();
  return sendVerificationOtpEmail(user.email, user.name, otp);
};

const sendPasswordResetOtpEmail = async (email, name, otp) => {
  try {
    const emailTemplate = buildPasswordResetOtpEmailTemplate({
      name,
      otp,
      expiresInMinutes: process.env.PASSWORD_RESET_OTP_EXPIRES_MINUTES,
    });

    const response = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL,
      to: [email],
      subject: emailTemplate.subject,
      html: emailTemplate.html,
      text: emailTemplate.text,
    });

    if (response.error) {
      const error = new Error(response.error.message || "Failed to send password reset email.");
      error.statusCode = 400;
      throw error;
    }

    return {
      delivered: true,
      data: response.data,
      otp,
    };
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("Password reset email send failed in development:", error.message);

      return {
        delivered: false,
        otp,
        error: error.message,
      };
    }

    error.statusCode = error.statusCode || 500;
    throw error;
  }
};

const issuePasswordResetOtp = async (user) => {
  const otp = generateOtp(Number(process.env.PASSWORD_RESET_OTP_LENGTH));
  const hashedOtp = await bcrypt.hash(otp, 10);

  user.passwordResetOtp = hashedOtp;
  user.passwordResetOtpExpiresAt = new Date(
    Date.now() + Number(process.env.PASSWORD_RESET_OTP_EXPIRES_MINUTES) * 60 * 1000,
  );

  await user.save();
  return sendPasswordResetOtpEmail(user.email, user.name, otp);
};

const sendProfileUpdateOtpEmail = async ({ email, name, otp, targetLabel, targetValue }) => {
  try {
    const emailTemplate = buildProfileUpdateOtpEmailTemplate({
      name,
      otp,
      expiresInMinutes: process.env.PROFILE_UPDATE_OTP_EXPIRES_MINUTES,
      targetLabel,
      targetValue,
    });

    const response = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL,
      to: [email],
      subject: emailTemplate.subject,
      html: emailTemplate.html,
      text: emailTemplate.text,
    });

    if (response.error) {
      const error = new Error(response.error.message || "Failed to send profile update email.");
      error.statusCode = 400;
      throw error;
    }

    return {
      delivered: true,
      data: response.data,
      otp,
      channel: "email",
    };
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("Profile update email send failed in development:", error.message);

      return {
        delivered: false,
        otp,
        error: error.message,
        channel: "email",
      };
    }

    error.statusCode = error.statusCode || 500;
    throw error;
  }
};

const issueEmailChangeOtp = async ({ user, newEmail }) => {
  const otp = generateOtp(Number(process.env.PROFILE_UPDATE_OTP_LENGTH));
  const hashedOtp = await bcrypt.hash(otp, 10);

  user.emailChangeOtp = hashedOtp;
  user.emailChangeOtpExpiresAt = new Date(
    Date.now() + Number(process.env.PROFILE_UPDATE_OTP_EXPIRES_MINUTES) * 60 * 1000,
  );
  user.pendingEmail = newEmail;

  await user.save();

  return sendProfileUpdateOtpEmail({
    email: newEmail,
    name: user.name,
    otp,
    targetLabel: "email",
    targetValue: newEmail,
  });
};

const issuePhoneChangeOtp = async ({ user, newPhone }) => {
  const otp = generateOtp(Number(process.env.PROFILE_UPDATE_OTP_LENGTH));
  const hashedOtp = await bcrypt.hash(otp, 10);

  user.phoneChangeOtp = hashedOtp;
  user.phoneChangeOtpExpiresAt = new Date(
    Date.now() + Number(process.env.PROFILE_UPDATE_OTP_EXPIRES_MINUTES) * 60 * 1000,
  );
  user.pendingPhone = newPhone;

  await user.save();

  if (process.env.NODE_ENV === "development") {
    return {
      delivered: false,
      otp,
      channel: "sms",
      error: "SMS provider is not configured. Use developmentOtp for testing.",
    };
  }

  const error = new Error("SMS provider is not configured for phone verification.");
  error.statusCode = 500;
  throw error;
};

const sendAuthResponse = async (res, statusCode, user, message) => {
  const accessToken = createAccessToken(user);
  const refreshToken = createRefreshToken(user);

  user.refreshToken = refreshToken;
  await user.save();

  res.cookie("accessToken", accessToken, getAccessCookieOptions());
  res.cookie("refreshToken", refreshToken, getRefreshCookieOptions());

  return res.status(statusCode).json({
    success: true,
    message,
    accessToken,
    refreshToken,
    user: user.toSafeObject(),
  });
};

const registerUser = async (req, res, next) => {
  try {
    const { name, email, phone, password, address } = req.body;

    if (!name || !email || !password) {
      const error = new Error("Name, email, and password are required.");
      error.statusCode = 400;
      throw error;
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });

    if (existingUser) {
      const error = new Error("An account with this email already exists.");
      error.statusCode = 409;
      throw error;
    }

    const user = await User.create({
      name,
      email,
      phone,
      password,
      address,
      role: USER_ROLES.USER,
    });

    const verificationDelivery = await issueVerificationOtp(user);

    return res.status(201).json({
      success: true,
      message: "User registered successfully. Please verify the OTP sent to your email.",
      user: user.toSafeObject(),
      ...(process.env.NODE_ENV === "development"
        ? {
            developmentOtp: verificationDelivery?.otp,
            emailDelivered: verificationDelivery?.delivered,
            emailError: verificationDelivery?.error,
          }
        : {}),
    });
  } catch (error) {
    next(error);
  }
};

const bootstrapPrivilegedAccount = async (req, res, next) => {
  try {
    const bootstrapKey = req.headers["x-admin-bootstrap-key"] || req.body.bootstrapKey;

    if (!process.env.ADMIN_BOOTSTRAP_KEY || bootstrapKey !== process.env.ADMIN_BOOTSTRAP_KEY) {
      const error = new Error("Invalid bootstrap key.");
      error.statusCode = 403;
      throw error;
    }

    const { name, email, phone, password, address, role } = req.body;

    if (!name || !email || !password || !role) {
      const error = new Error("Name, email, password, and role are required.");
      error.statusCode = 400;
      throw error;
    }

    if (!ROLE_VALUES.includes(role) || role === USER_ROLES.USER) {
      const error = new Error("Use a valid privileged role for bootstrap.");
      error.statusCode = 400;
      throw error;
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });

    if (existingUser) {
      const error = new Error("An account with this email already exists.");
      error.statusCode = 409;
      throw error;
    }

    const user = await User.create({
      name,
      email,
      phone,
      password,
      address,
      role,
      isVerified: true,
    });

    return sendAuthResponse(res, 201, user, "Privileged account created successfully.");
  } catch (error) {
    next(error);
  }
};

const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      const error = new Error("Email and password are required.");
      error.statusCode = 400;
      throw error;
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
      "+password +refreshToken",
    );

    if (!user) {
      const error = new Error("Invalid email or password.");
      error.statusCode = 401;
      throw error;
    }

    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      const error = new Error("Invalid email or password.");
      error.statusCode = 401;
      throw error;
    }

    if (!user.isVerified) {
      const error = new Error("Please verify your email with the OTP before logging in.");
      error.statusCode = 403;
      throw error;
    }

    user.lastLoginAt = new Date();
    await user.save();

    return sendAuthResponse(res, 200, user, "Logged in successfully.");
  } catch (error) {
    next(error);
  }
};

const verifyEmailOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      const error = new Error("Email and OTP are required.");
      error.statusCode = 400;
      throw error;
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
      "+emailVerificationOtp +emailVerificationOtpExpiresAt +refreshToken",
    );

    if (!user) {
      const error = new Error("User not found.");
      error.statusCode = 404;
      throw error;
    }

    if (user.isVerified) {
      return res.status(200).json({
        success: true,
        message: "Email is already verified.",
        user: user.toSafeObject(),
      });
    }

    if (!user.emailVerificationOtp || !user.emailVerificationOtpExpiresAt) {
      const error = new Error("No verification OTP found. Please request a new OTP.");
      error.statusCode = 400;
      throw error;
    }

    if (user.emailVerificationOtpExpiresAt.getTime() < Date.now()) {
      const error = new Error("OTP has expired. Please request a new OTP.");
      error.statusCode = 400;
      throw error;
    }

    const isOtpValid = await user.compareEmailVerificationOtp(otp);

    if (!isOtpValid) {
      const error = new Error("Invalid OTP.");
      error.statusCode = 400;
      throw error;
    }

    user.isVerified = true;
    user.emailVerificationOtp = null;
    user.emailVerificationOtpExpiresAt = null;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Email verified successfully.",
      user: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

const resendEmailOtp = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      const error = new Error("Email is required.");
      error.statusCode = 400;
      throw error;
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      const error = new Error("User not found.");
      error.statusCode = 404;
      throw error;
    }

    if (user.isVerified) {
      return res.status(200).json({
        success: true,
        message: "Email is already verified.",
      });
    }

    const verificationDelivery = await issueVerificationOtp(user);

    return res.status(200).json({
      success: true,
      message: "A new OTP has been sent to your email.",
      ...(process.env.NODE_ENV === "development"
        ? {
            developmentOtp: verificationDelivery?.otp,
            emailDelivered: verificationDelivery?.delivered,
            emailError: verificationDelivery?.error,
          }
        : {}),
    });
  } catch (error) {
    next(error);
  }
};

const requestPasswordResetOtp = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      const error = new Error("Email is required.");
      error.statusCode = 400;
      throw error;
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      const error = new Error("User not found.");
      error.statusCode = 404;
      throw error;
    }

    const resetDelivery = await issuePasswordResetOtp(user);

    return res.status(200).json({
      success: true,
      message: "Password reset OTP has been sent to your email.",
      ...(process.env.NODE_ENV === "development"
        ? {
            developmentOtp: resetDelivery?.otp,
            emailDelivered: resetDelivery?.delivered,
            emailError: resetDelivery?.error,
          }
        : {}),
    });
  } catch (error) {
    next(error);
  }
};

const verifyPasswordResetOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      const error = new Error("Email and OTP are required.");
      error.statusCode = 400;
      throw error;
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
      "+passwordResetOtp +passwordResetOtpExpiresAt",
    );

    if (!user) {
      const error = new Error("User not found.");
      error.statusCode = 404;
      throw error;
    }

    if (!user.passwordResetOtp || !user.passwordResetOtpExpiresAt) {
      const error = new Error("No password reset OTP found. Please request a new OTP.");
      error.statusCode = 400;
      throw error;
    }

    if (user.passwordResetOtpExpiresAt.getTime() < Date.now()) {
      const error = new Error("OTP has expired. Please request a new OTP.");
      error.statusCode = 400;
      throw error;
    }

    const isOtpValid = await user.comparePasswordResetOtp(otp);

    if (!isOtpValid) {
      const error = new Error("Invalid OTP.");
      error.statusCode = 400;
      throw error;
    }

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully. You can now set a new password.",
    });
  } catch (error) {
    next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { email, otp, newPassword, confirmPassword } = req.body;

    if (!email || !otp || !newPassword || !confirmPassword) {
      const error = new Error("Email, OTP, new password, and confirm password are required.");
      error.statusCode = 400;
      throw error;
    }

    if (newPassword !== confirmPassword) {
      const error = new Error("New password and confirm password do not match.");
      error.statusCode = 400;
      throw error;
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
      "+passwordResetOtp +passwordResetOtpExpiresAt +password +refreshToken",
    );

    if (!user) {
      const error = new Error("User not found.");
      error.statusCode = 404;
      throw error;
    }

    if (!user.passwordResetOtp || !user.passwordResetOtpExpiresAt) {
      const error = new Error("No password reset OTP found. Please request a new OTP.");
      error.statusCode = 400;
      throw error;
    }

    if (user.passwordResetOtpExpiresAt.getTime() < Date.now()) {
      const error = new Error("OTP has expired. Please request a new OTP.");
      error.statusCode = 400;
      throw error;
    }

    const isOtpValid = await user.comparePasswordResetOtp(otp);

    if (!isOtpValid) {
      const error = new Error("Invalid OTP.");
      error.statusCode = 400;
      throw error;
    }

    user.password = newPassword;
    user.refreshToken = null;
    user.passwordResetOtp = null;
    user.passwordResetOtpExpiresAt = null;

    await user.save();

    res.clearCookie("accessToken", getAccessCookieOptions());
    res.clearCookie("refreshToken", getRefreshCookieOptions());

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. Please login with your new password.",
    });
  } catch (error) {
    next(error);
  }
};

const refreshAccessToken = async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      const error = new Error("Refresh token is required.");
      error.statusCode = 401;
      throw error;
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.userId).select("+refreshToken");

    if (!user || !user.refreshToken || user.refreshToken !== refreshToken) {
      const error = new Error("Invalid refresh token.");
      error.statusCode = 401;
      throw error;
    }

    if (!user.isActive) {
      const error = new Error("This account is currently inactive.");
      error.statusCode = 403;
      throw error;
    }

    const nextAccessToken = createAccessToken(user);
    const nextRefreshToken = createRefreshToken(user);

    user.refreshToken = nextRefreshToken;
    await user.save();

    res.cookie("accessToken", nextAccessToken, getAccessCookieOptions());
    res.cookie("refreshToken", nextRefreshToken, getRefreshCookieOptions());

    res.status(200).json({
      success: true,
      message: "Access token refreshed successfully.",
      accessToken: nextAccessToken,
      refreshToken: nextRefreshToken,
    });
  } catch (error) {
    next(error);
  }
};

const getCurrentUser = async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user.toSafeObject(),
  });
};

const updateCurrentUser = async (req, res, next) => {
  try {
    const { name, address, image } = req.body;

    if (!name) {
      const error = new Error("Name is required.");
      error.statusCode = 400;
      throw error;
    }

    req.user.name = name;
    req.user.address = address || "";
    if (typeof image === "string") {
      req.user.image = image;
    }

    await req.user.save();

    res.status(200).json({
      success: true,
      message: "Basic profile updated successfully.",
      user: req.user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

const uploadProfileImage = async (req, res, next) => {
  try {
    if (!req.file) {
      const error = new Error("Profile image file is required.");
      error.statusCode = 400;
      throw error;
    }

    const imagePath = `/uploads/images/${req.file.filename}`;

    req.user.image = imagePath;
    await req.user.save();

    return res.status(200).json({
      success: true,
      message: "Profile image uploaded successfully.",
      image: imagePath,
      user: req.user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

const requestEmailChangeOtp = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      const error = new Error("New email is required.");
      error.statusCode = 400;
      throw error;
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (normalizedEmail === req.user.email) {
      const error = new Error("Please enter a different email address.");
      error.statusCode = 400;
      throw error;
    }

    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: req.user._id },
    });

    if (existingUser) {
      const error = new Error("An account with this email already exists.");
      error.statusCode = 409;
      throw error;
    }

    const delivery = await issueEmailChangeOtp({
      user: req.user,
      newEmail: normalizedEmail,
    });

    return res.status(200).json({
      success: true,
      message: "A verification OTP has been sent to the new email address.",
      verificationChannel: "email",
      verificationTarget: normalizedEmail,
      ...(process.env.NODE_ENV === "development"
        ? {
            developmentOtp: delivery?.otp,
            otpDelivered: delivery?.delivered,
            otpError: delivery?.error,
          }
        : {}),
    });
  } catch (error) {
    next(error);
  }
};

const verifyEmailChangeOtp = async (req, res, next) => {
  try {
    const { otp } = req.body;

    if (!otp) {
      const error = new Error("OTP is required.");
      error.statusCode = 400;
      throw error;
    }

    const currentUserWithPendingEmail = await User.findById(req.user._id).select(
      "+emailChangeOtp +emailChangeOtpExpiresAt +pendingEmail",
    );

    if (!currentUserWithPendingEmail) {
      const error = new Error("User not found.");
      error.statusCode = 404;
      throw error;
    }

    if (!currentUserWithPendingEmail.emailChangeOtp || !currentUserWithPendingEmail.emailChangeOtpExpiresAt) {
      const error = new Error("No pending email change found. Please request a new OTP.");
      error.statusCode = 400;
      throw error;
    }

    if (currentUserWithPendingEmail.emailChangeOtpExpiresAt.getTime() < Date.now()) {
      const error = new Error("OTP has expired. Please request a new OTP.");
      error.statusCode = 400;
      throw error;
    }

    const isOtpValid = await currentUserWithPendingEmail.compareEmailChangeOtp(otp);

    if (!isOtpValid) {
      const error = new Error("Invalid OTP.");
      error.statusCode = 400;
      throw error;
    }

    currentUserWithPendingEmail.email =
      currentUserWithPendingEmail.pendingEmail || currentUserWithPendingEmail.email;
    currentUserWithPendingEmail.emailChangeOtp = null;
    currentUserWithPendingEmail.emailChangeOtpExpiresAt = null;
    currentUserWithPendingEmail.pendingEmail = "";

    await currentUserWithPendingEmail.save();

    return res.status(200).json({
      success: true,
      message: "Email changed successfully.",
      user: currentUserWithPendingEmail.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

const requestPhoneChangeOtp = async (req, res, next) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      const error = new Error("New phone number is required.");
      error.statusCode = 400;
      throw error;
    }

    const normalizedPhone = phone.trim();

    if (normalizedPhone === (req.user.phone || "")) {
      const error = new Error("Please enter a different phone number.");
      error.statusCode = 400;
      throw error;
    }

    const delivery = await issuePhoneChangeOtp({
      user: req.user,
      newPhone: normalizedPhone,
    });

    return res.status(200).json({
      success: true,
      message: "A verification OTP has been prepared for the phone update.",
      verificationChannel: "sms",
      verificationTarget: normalizedPhone,
      ...(process.env.NODE_ENV === "development"
        ? {
            developmentOtp: delivery?.otp,
            otpDelivered: delivery?.delivered,
            otpError: delivery?.error,
          }
        : {}),
    });
  } catch (error) {
    next(error);
  }
};

const verifyPhoneChangeOtp = async (req, res, next) => {
  try {
    const { otp } = req.body;

    if (!otp) {
      const error = new Error("OTP is required.");
      error.statusCode = 400;
      throw error;
    }

    const currentUserWithPendingPhone = await User.findById(req.user._id).select(
      "+phoneChangeOtp +phoneChangeOtpExpiresAt +pendingPhone",
    );

    if (!currentUserWithPendingPhone) {
      const error = new Error("User not found.");
      error.statusCode = 404;
      throw error;
    }

    if (!currentUserWithPendingPhone.phoneChangeOtp || !currentUserWithPendingPhone.phoneChangeOtpExpiresAt) {
      const error = new Error("No pending phone change found. Please request a new OTP.");
      error.statusCode = 400;
      throw error;
    }

    if (currentUserWithPendingPhone.phoneChangeOtpExpiresAt.getTime() < Date.now()) {
      const error = new Error("OTP has expired. Please request a new OTP.");
      error.statusCode = 400;
      throw error;
    }

    const isOtpValid = await currentUserWithPendingPhone.comparePhoneChangeOtp(otp);

    if (!isOtpValid) {
      const error = new Error("Invalid OTP.");
      error.statusCode = 400;
      throw error;
    }

    currentUserWithPendingPhone.phone =
      currentUserWithPendingPhone.pendingPhone || currentUserWithPendingPhone.phone;
    currentUserWithPendingPhone.phoneChangeOtp = null;
    currentUserWithPendingPhone.phoneChangeOtpExpiresAt = null;
    currentUserWithPendingPhone.pendingPhone = "";

    await currentUserWithPendingPhone.save();

    return res.status(200).json({
      success: true,
      message: "Phone changed successfully.",
      user: currentUserWithPendingPhone.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

const requestChangePasswordOtp = async (req, res, next) => {
  try {
    const changePasswordDelivery = await issuePasswordResetOtp(req.user);

    return res.status(200).json({
      success: true,
      message: "A password change OTP has been sent to your email.",
      ...(process.env.NODE_ENV === "development"
        ? {
            developmentOtp: changePasswordDelivery?.otp,
            emailDelivered: changePasswordDelivery?.delivered,
            emailError: changePasswordDelivery?.error,
          }
        : {}),
    });
  } catch (error) {
    next(error);
  }
};

const verifyChangePasswordOtp = async (req, res, next) => {
  try {
    const { otp } = req.body;

    if (!otp) {
      const error = new Error("OTP is required.");
      error.statusCode = 400;
      throw error;
    }

    const currentUserWithOtp = await User.findById(req.user._id).select(
      "+passwordResetOtp +passwordResetOtpExpiresAt",
    );

    if (!currentUserWithOtp) {
      const error = new Error("User not found.");
      error.statusCode = 404;
      throw error;
    }

    if (!currentUserWithOtp.passwordResetOtp || !currentUserWithOtp.passwordResetOtpExpiresAt) {
      const error = new Error("No password change OTP found. Please request a new OTP.");
      error.statusCode = 400;
      throw error;
    }

    if (currentUserWithOtp.passwordResetOtpExpiresAt.getTime() < Date.now()) {
      const error = new Error("OTP has expired. Please request a new OTP.");
      error.statusCode = 400;
      throw error;
    }

    const isOtpValid = await currentUserWithOtp.comparePasswordResetOtp(otp);

    if (!isOtpValid) {
      const error = new Error("Invalid OTP.");
      error.statusCode = 400;
      throw error;
    }

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully. You can now change your password.",
    });
  } catch (error) {
    next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { otp, currentPassword, newPassword, confirmPassword } = req.body;

    if (!otp || !currentPassword || !newPassword || !confirmPassword) {
      const error = new Error("OTP, current password, new password, and confirm password are required.");
      error.statusCode = 400;
      throw error;
    }

    if (newPassword !== confirmPassword) {
      const error = new Error("New password and confirm password do not match.");
      error.statusCode = 400;
      throw error;
    }

    const currentUserWithPassword = await User.findById(req.user._id).select(
      "+password +passwordResetOtp +passwordResetOtpExpiresAt +refreshToken",
    );

    if (!currentUserWithPassword) {
      const error = new Error("User not found.");
      error.statusCode = 404;
      throw error;
    }

    if (!currentUserWithPassword.passwordResetOtp || !currentUserWithPassword.passwordResetOtpExpiresAt) {
      const error = new Error("No password change OTP found. Please request a new OTP.");
      error.statusCode = 400;
      throw error;
    }

    if (currentUserWithPassword.passwordResetOtpExpiresAt.getTime() < Date.now()) {
      const error = new Error("OTP has expired. Please request a new OTP.");
      error.statusCode = 400;
      throw error;
    }

    const isOtpValid = await currentUserWithPassword.comparePasswordResetOtp(otp);

    if (!isOtpValid) {
      const error = new Error("Invalid OTP.");
      error.statusCode = 400;
      throw error;
    }

    const isCurrentPasswordValid = await currentUserWithPassword.comparePassword(currentPassword);

    if (!isCurrentPasswordValid) {
      const error = new Error("Current password is incorrect.");
      error.statusCode = 400;
      throw error;
    }

    currentUserWithPassword.password = newPassword;
    currentUserWithPassword.refreshToken = null;
    currentUserWithPassword.passwordResetOtp = null;
    currentUserWithPassword.passwordResetOtpExpiresAt = null;

    await currentUserWithPassword.save();

    res.clearCookie("accessToken", getAccessCookieOptions());
    res.clearCookie("refreshToken", getRefreshCookieOptions());

    return res.status(200).json({
      success: true,
      message: "Password changed successfully. Please login again.",
    });
  } catch (error) {
    next(error);
  }
};

const logoutUser = async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (refreshToken) {
      await User.findOneAndUpdate({ refreshToken }, { refreshToken: null });
    }

    res.clearCookie("accessToken", getAccessCookieOptions());
    res.clearCookie("refreshToken", getRefreshCookieOptions());

    res.status(200).json({
      success: true,
      message: "Logged out successfully.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  bootstrapPrivilegedAccount,
  loginUser,
  verifyEmailOtp,
  resendEmailOtp,
  refreshAccessToken,
  getCurrentUser,
  updateCurrentUser,
  uploadProfileImage,
  requestEmailChangeOtp,
  verifyEmailChangeOtp,
  requestPhoneChangeOtp,
  verifyPhoneChangeOtp,
  requestChangePasswordOtp,
  verifyChangePasswordOtp,
  changePassword,
  logoutUser,
  requestPasswordResetOtp,
  verifyPasswordResetOtp,
  resetPassword,
};
