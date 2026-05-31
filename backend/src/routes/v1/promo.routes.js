const express = require("express");
const {
  getPromos,
  getPromo,
  createPromo,
  updatePromo,
  deletePromo,
} = require("../../controllers/v1/promo.controller");
const { USER_ROLES } = require("../../config/roles");
const { protect, authorize } = require("../../middleware/v1/auth");

const router = express.Router();
const campaignManagers = [USER_ROLES.ADMIN, USER_ROLES.MANAGER, USER_ROLES.EDITOR];

router.get("/", protect, authorize(...campaignManagers), getPromos);
router.get("/:promoId", protect, authorize(...campaignManagers), getPromo);
router.post("/", protect, authorize(...campaignManagers), createPromo);
router.patch("/:promoId", protect, authorize(...campaignManagers), updatePromo);
router.delete("/:promoId", protect, authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGER), deletePromo);

module.exports = router;
