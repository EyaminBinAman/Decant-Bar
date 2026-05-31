const express = require("express");
const {
  getOrders,
  getOrder,
  updateOrderStatus,
  updateOrderPayment,
} = require("../../controllers/v1/order.controller");
const { USER_ROLES } = require("../../config/roles");
const { protect, authorize } = require("../../middleware/v1/auth");

const router = express.Router();
const commerceManagers = [
  USER_ROLES.ADMIN,
  USER_ROLES.MANAGER,
  USER_ROLES.ACCOUNTANT,
  USER_ROLES.EDITOR,
];

router.use(protect, authorize(...commerceManagers));

router.get("/", getOrders);
router.get("/:orderId", getOrder);
router.patch("/:orderId/status", updateOrderStatus);
router.patch("/:orderId/payment", updateOrderPayment);

module.exports = router;
