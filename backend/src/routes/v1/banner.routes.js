const express = require("express");
const {
  getBanners,
  getBanner,
  createBanner,
  updateBanner,
  deleteBanner,
} = require("../../controllers/v1/banner.controller");
const { USER_ROLES } = require("../../config/roles");
const { protect, authorize } = require("../../middleware/v1/auth");
const { singleImageUpload } = require("../../utils/v1/upload");

const router = express.Router();
const campaignManagers = [USER_ROLES.ADMIN, USER_ROLES.MANAGER, USER_ROLES.EDITOR];

router.get("/", getBanners);
router.get("/:bannerId", getBanner);
router.post("/", protect, authorize(...campaignManagers), singleImageUpload("image"), createBanner);
router.patch("/:bannerId", protect, authorize(...campaignManagers), singleImageUpload("image"), updateBanner);
router.delete("/:bannerId", protect, authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGER), deleteBanner);

module.exports = router;
