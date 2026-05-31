const mongoose = require("mongoose");

const bannerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    route: {
      type: String,
      required: true,
      trim: true,
    },
    sliderOrder: {
      type: Number,
      default: 1,
      min: 1,
    },
    image: {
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

module.exports = mongoose.models.Banner || mongoose.model("Banner", bannerSchema);
