const mongoose = require("mongoose");

const baseSchema = new mongoose.Schema(
  {
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    strict: false,
  },
);

module.exports = mongoose.models.BaseModel || mongoose.model("BaseModel", baseSchema);
