const mongoose = require("mongoose");

const PROMO_SCOPE_VALUES = [
  "All",
  "Products",
  "Brands",
  "Gifts",
  "Categories",
  "User Specific",
  "First Time Order",
];

const promoSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      unique: true,
    },
    usageLimit: {
      type: Number,
      default: 0,
      min: 0,
    },
    perUserLimit: {
      type: Number,
      default: 0,
      min: 0,
    },
    createdAtCustom: {
      type: Date,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    scope: {
      type: String,
      enum: PROMO_SCOPE_VALUES,
      default: "All",
    },
    target: {
      type: String,
      trim: true,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = {
  Promo: mongoose.models.Promo || mongoose.model("Promo", promoSchema),
  PROMO_SCOPE_VALUES,
};
