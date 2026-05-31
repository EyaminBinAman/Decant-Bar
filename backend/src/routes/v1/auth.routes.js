const express = require("express");
const {
  registerUser,
  bootstrapPrivilegedAccount,
  loginUser,
  verifyEmailOtp,
  resendEmailOtp,
  requestPasswordResetOtp,
  verifyPasswordResetOtp,
  resetPassword,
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
} = require("../../controllers/v1/auth.controller");
const { protect } = require("../../middleware/v1/auth");
const { singleImageUpload } = require("../../utils/v1/upload");

const router = express.Router();

router.post("/register", registerUser);
router.post("/bootstrap", bootstrapPrivilegedAccount);
router.post("/login", loginUser);
router.post("/verify-email-otp", verifyEmailOtp);
router.post("/resend-email-otp", resendEmailOtp);
router.post("/request-password-reset-otp", requestPasswordResetOtp);
router.post("/verify-password-reset-otp", verifyPasswordResetOtp);
router.post("/reset-password", resetPassword);
router.post("/refresh-token", refreshAccessToken);
router.get("/me", protect, getCurrentUser);
router.put("/me", protect, updateCurrentUser);
router.patch("/me", protect, updateCurrentUser);
router.post("/upload-profile-image", protect, singleImageUpload("image"), uploadProfileImage);
router.post("/request-email-change-otp", protect, requestEmailChangeOtp);
router.post("/verify-email-change-otp", protect, verifyEmailChangeOtp);
router.post("/request-phone-change-otp", protect, requestPhoneChangeOtp);
router.post("/verify-phone-change-otp", protect, verifyPhoneChangeOtp);
router.post("/request-change-password-otp", protect, requestChangePasswordOtp);
router.post("/verify-change-password-otp", protect, verifyChangePasswordOtp);
router.post("/change-password", protect, changePassword);
router.post("/logout", logoutUser);

module.exports = router;
