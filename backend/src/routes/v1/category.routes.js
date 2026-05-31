const express = require("express");
const {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../../controllers/v1/category.controller");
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

router.get("/", getCategories);
router.get("/:categoryId", getCategory);
router.post("/", protect, authorize(...catalogManagers), singleImageUpload("image"), createCategory);
router.patch("/:categoryId", protect, authorize(...catalogManagers), singleImageUpload("image"), updateCategory);
router.delete("/:categoryId", protect, authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGER), deleteCategory);

module.exports = router;
