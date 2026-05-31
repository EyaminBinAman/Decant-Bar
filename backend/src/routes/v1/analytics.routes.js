const express = require("express");
const { getSalesReport } = require("../../controllers/v1/analytics.controller");
const { USER_ROLES } = require("../../config/roles");
const { protect, authorize } = require("../../middleware/v1/auth");

const router = express.Router();

router.get(
  "/sales-report",
  protect,
  authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGER, USER_ROLES.EDITOR, USER_ROLES.ACCOUNTANT),
  getSalesReport,
);

module.exports = router;
