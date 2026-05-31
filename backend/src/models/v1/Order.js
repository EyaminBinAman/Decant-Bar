const mongoose = require("mongoose");

const ORDER_STATUS_VALUES = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
  "Returned",
];

const PAYMENT_STATUS_VALUES = ["Unpaid", "Paid", "Refunded"];

const orderCustomerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, trim: true, default: "" },
    email: { type: String, trim: true, lowercase: true, default: "" },
    address: { type: String, trim: true, default: "" },
    zone: { type: String, trim: true, default: "" },
  },
  { _id: false },
);

const orderPaymentSchema = new mongoose.Schema(
  {
    method: { type: String, trim: true, default: "Cash On Delivery" },
    status: { type: String, enum: PAYMENT_STATUS_VALUES, default: "Unpaid" },
  },
  { _id: false },
);

const orderCouponSchema = new mongoose.Schema(
  {
    code: { type: String, trim: true, default: "None" },
    discount: { type: Number, default: 0, min: 0 },
  },
  { _id: false },
);

const orderPricingSchema = new mongoose.Schema(
  {
    subtotal: { type: Number, required: true, min: 0, default: 0 },
    delivery: { type: Number, required: true, min: 0, default: 0 },
    total: { type: Number, required: true, min: 0, default: 0 },
  },
  { _id: false },
);

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      default: null,
    },
    name: { type: String, required: true, trim: true },
    brand: { type: String, trim: true, default: "" },
    volume: { type: String, trim: true, default: "" },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    price: { type: Number, required: true, min: 0, default: 0 },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    customer: {
      type: orderCustomerSchema,
      required: true,
    },
    status: {
      type: String,
      enum: ORDER_STATUS_VALUES,
      default: "Pending",
    },
    eta: {
      type: String,
      trim: true,
      default: "",
    },
    payment: {
      type: orderPaymentSchema,
      default: () => ({}),
    },
    coupon: {
      type: orderCouponSchema,
      default: () => ({}),
    },
    pricing: {
      type: orderPricingSchema,
      required: true,
    },
    items: {
      type: [orderItemSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

module.exports = {
  Order: mongoose.models.Order || mongoose.model("Order", orderSchema),
  ORDER_STATUS_VALUES,
  PAYMENT_STATUS_VALUES,
};
