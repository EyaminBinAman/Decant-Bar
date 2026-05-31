const express = require("express");
const {
  getLoveNotesPackages,
  getLoveNotesPackage,
  createLoveNotesPackage,
  updateLoveNotesPackage,
  deleteLoveNotesPackage,
} = require("../../controllers/v1/loveNotes.controller");
const { USER_ROLES } = require("../../config/roles");
const { protect, authorize } = require("../../middleware/v1/auth");
const { singleImageUpload } = require("../../utils/v1/upload");

const router = express.Router();
const campaignManagers = [USER_ROLES.ADMIN, USER_ROLES.MANAGER, USER_ROLES.EDITOR];

router.get("/", protect, authorize(...campaignManagers), getLoveNotesPackages);
router.get("/:packageId", protect, authorize(...campaignManagers), getLoveNotesPackage);
router.post("/", protect, authorize(...campaignManagers), singleImageUpload("image"), createLoveNotesPackage);
router.patch("/:packageId", protect, authorize(...campaignManagers), singleImageUpload("image"), updateLoveNotesPackage);
router.delete("/:packageId", protect, authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGER), deleteLoveNotesPackage);

module.exports = router;
