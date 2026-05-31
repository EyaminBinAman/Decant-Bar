const express = require("express");
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../../controllers/v1/product.controller");
const { USER_ROLES } = require("../../config/roles");
const { protect, authorize } = require("../../middleware/v1/auth");
const { multipleImageUpload } = require("../../utils/v1/upload");

const router = express.Router();
const catalogManagers = [
  USER_ROLES.ADMIN,
  USER_ROLES.MANAGER,
  USER_ROLES.EDITOR,
  USER_ROLES.INVENTORY_MANAGER,
];

router.get("/", getProducts);
router.get("/:productId", getProduct);
router.post("/", protect, authorize(...catalogManagers), multipleImageUpload("images", 8), createProduct);
router.patch("/:productId", protect, authorize(...catalogManagers), multipleImageUpload("images", 8), updateProduct);
router.delete("/:productId", protect, authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGER), deleteProduct);

module.exports = router;
