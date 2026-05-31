const express = require("express");
const {
  deleteReviewReply,
  getReviews,
  updateReviewReply,
} = require("../../controllers/v1/review.controller");
const { USER_ROLES } = require("../../config/roles");
const { protect, authorize } = require("../../middleware/v1/auth");

const router = express.Router();

router.get(
  "/",
  protect,
  authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGER, USER_ROLES.EDITOR),
  getReviews,
);
router.patch(
  "/:reviewId/reply",
  protect,
  authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGER, USER_ROLES.EDITOR),
  updateReviewReply,
);
router.delete(
  "/:reviewId/reply",
  protect,
  authorize(USER_ROLES.ADMIN, USER_ROLES.MANAGER, USER_ROLES.EDITOR),
  deleteReviewReply,
);

module.exports = router;
