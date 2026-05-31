const express = require("express");
const { getDashboardSummary } = require("../../controllers/v1/dashboard.controller");
const { USER_ROLES } = require("../../config/roles");
const { protect, authorize } = require("../../middleware/v1/auth");

const router = express.Router();

router.get(
  "/summary",
  protect,
  authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGER, USER_ROLES.EDITOR, USER_ROLES.ACCOUNTANT),
  getDashboardSummary,
);

module.exports = router;
