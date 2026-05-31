const express = require("express");
const {
  getBrands,
  getBrand,
  createBrand,
  updateBrand,
  deleteBrand,
} = require("../../controllers/v1/brand.controller");
const { USER_ROLES } = require("../../config/roles");
const { protect, authorize } = require("../../middleware/v1/auth");
const { singleImageUpload } = require("../../utils/v1/upload");

const router = express.Router();
const catalogManagers = [
  USER_ROLES.ADMIN,
  USER_ROLES.MANAGER,
  USER_ROLES.EDITOR,
  USER_ROLES.INVENTORY_MANAGER,
];

router.get("/", getBrands);
router.get("/:brandId", getBrand);
router.post("/", protect, authorize(...catalogManagers), singleImageUpload("image"), createBrand);
router.patch("/:brandId", protect, authorize(...catalogManagers), singleImageUpload("image"), updateBrand);
router.delete("/:brandId", protect, authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGER), deleteBrand);

module.exports = router;
