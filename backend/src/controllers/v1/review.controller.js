const Review = require("../../models/v1/Review");

const formatReview = (review) => ({
  id: review._id,
  customer: review.customer?.name || "Unknown Customer",
  customerEmail: review.customer?.email || "",
  productId: review.product?.productId || "",
  product: review.product?.name || "Unknown Product",
  rating: review.rating,
  comment: review.comment,
  reply: review.reply?.message || "",
  repliedAt: review.reply?.repliedAt || null,
  createdAt: review.createdAt,
});

const getReviews = async (_req, res, next) => {
  try {
    const reviews = await Review.find({})
      .populate("customer", "name email")
      .populate("product", "name productId")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      reviews: reviews.map(formatReview),
    });
  } catch (error) {
    next(error);
  }
};

const updateReviewReply = async (req, res, next) => {
  try {
    const { message } = req.body;

    if (!message || !String(message).trim()) {
      const error = new Error("Reply message is required.");
      error.statusCode = 400;
      throw error;
    }

    const review = await Review.findById(req.params.reviewId)
      .populate("customer", "name email")
      .populate("product", "name productId");

    if (!review) {
      const error = new Error("Review not found.");
      error.statusCode = 404;
      throw error;
    }

    review.reply = {
      message: String(message).trim(),
      repliedAt: new Date(),
      repliedBy: req.user._id,
    };

    await review.save();

    res.status(200).json({
      success: true,
      message: "Review reply saved successfully.",
      review: formatReview(review),
    });
  } catch (error) {
    next(error);
  }
};

const deleteReviewReply = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.reviewId)
      .populate("customer", "name email")
      .populate("product", "name productId");

    if (!review) {
      const error = new Error("Review not found.");
      error.statusCode = 404;
      throw error;
    }

    review.reply = {
      message: "",
      repliedAt: null,
      repliedBy: null,
    };

    await review.save();

    res.status(200).json({
      success: true,
      message: "Review reply deleted successfully.",
      review: formatReview(review),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getReviews,
  updateReviewReply,
  deleteReviewReply,
};
