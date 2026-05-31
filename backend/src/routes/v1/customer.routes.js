const express = require("express");
const { getCustomers } = require("../../controllers/v1/customer.controller");
const { USER_ROLES } = require("../../config/roles");
const { protect, authorize } = require("../../middleware/v1/auth");

const router = express.Router();

router.get(
  "/",
  protect,
  authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGER),
  getCustomers,
);

module.exports = router;
