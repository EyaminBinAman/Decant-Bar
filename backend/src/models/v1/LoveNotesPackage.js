const mongoose = require("mongoose");

const includedItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    sizeMl: {
      type: Number,
      required: true,
      min: 1,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
    buyPrice: {
      type: Number,
      default: 0,
      min: 0,
    },
    sellPrice: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { _id: false },
);

const loveNotesPackageSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    theme: {
      type: String,
      trim: true,
      default: "",
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    sliderOrder: {
      type: Number,
      default: 1,
      min: 1,
    },
    customMessageEnabled: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    image: {
      type: String,
      trim: true,
      default: "",
    },
    includedItems: {
      type: [includedItemSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

module.exports =
  mongoose.models.LoveNotesPackage ||
  mongoose.model("LoveNotesPackage", loveNotesPackageSchema);
