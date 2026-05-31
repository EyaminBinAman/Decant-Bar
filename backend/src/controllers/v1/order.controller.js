const { Order, ORDER_STATUS_VALUES, PAYMENT_STATUS_VALUES } = require("../../models/v1/Order");

const ACTIVE_ORDER_STATUSES = ["Pending", "Processing", "Shipped"];
const HISTORY_ORDER_STATUSES = ["Delivered", "Cancelled", "Returned"];

const money = (value) => `$${Number(value || 0).toFixed(2)}`;

const formatOrder = (order) => ({
  slug: order.slug,
  id: order.orderNumber.startsWith("#") ? order.orderNumber : `#${order.orderNumber}`,
  status: order.status,
  eta: order.eta,
  customer: order.customer,
  payment: order.payment,
  coupon: {
    code: order.coupon?.code || "None",
    discount: money(order.coupon?.discount || 0),
  },
  pricing: {
    subtotal: money(order.pricing?.subtotal || 0),
    delivery: money(order.pricing?.delivery || 0),
    total: money(order.pricing?.total || 0),
  },
  items: (order.items || []).map((item) => ({
    name: item.name,
    brand: item.brand,
    volume: item.volume,
    quantity: item.quantity,
    price: money(item.price),
  })),
  createdAt: order.createdAt,
  updatedAt: order.updatedAt,
});

const getOrderStats = async () => {
  const [
    totalOrders,
    pending,
    processing,
    shipped,
    delivered,
    cancelled,
    returned,
    unpaid,
    paidOrders,
    refunded,
  ] = await Promise.all([
    Order.countDocuments({}),
    Order.countDocuments({ status: "Pending" }),
    Order.countDocuments({ status: "Processing" }),
    Order.countDocuments({ status: "Shipped" }),
    Order.countDocuments({ status: "Delivered" }),
    Order.countDocuments({ status: "Cancelled" }),
    Order.countDocuments({ status: "Returned" }),
    Order.countDocuments({ "payment.status": "Unpaid" }),
    Order.countDocuments({ "payment.status": "Paid" }),
    Order.countDocuments({ "payment.status": "Refunded" }),
  ]);

  return {
    totalOrders,
    pending,
    processing,
    shipped,
    delivered,
    cancelled,
    returned,
    unpaid,
    paidOrders,
    refunded,
  };
};

const getOrders = async (req, res, next) => {
  try {
    const scope = String(req.query.scope || "all");
    const filter = {};

    if (scope === "active") {
      filter.status = { $in: ACTIVE_ORDER_STATUSES };
    }

    if (scope === "history") {
      filter.status = { $in: HISTORY_ORDER_STATUSES };
    }

    const [orders, stats] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }),
      getOrderStats(),
    ]);

    res.status(200).json({
      success: true,
      stats,
      orders: orders.map(formatOrder),
    });
  } catch (error) {
    next(error);
  }
};

const getOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({ slug: req.params.orderId.toLowerCase() });

    if (!order) {
      const error = new Error("Order not found.");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      order: formatOrder(order),
      meta: {
        orderStatuses: ORDER_STATUS_VALUES,
        paymentStatuses: PAYMENT_STATUS_VALUES,
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!ORDER_STATUS_VALUES.includes(status)) {
      const error = new Error("Please choose a valid order status.");
      error.statusCode = 400;
      throw error;
    }

    const order = await Order.findOne({ slug: req.params.orderId.toLowerCase() });

    if (!order) {
      const error = new Error("Order not found.");
      error.statusCode = 404;
      throw error;
    }

    order.status = status;
    await order.save();

    res.status(200).json({
      success: true,
      message: "Order status updated successfully.",
      order: formatOrder(order),
    });
  } catch (error) {
    next(error);
  }
};

const updateOrderPayment = async (req, res, next) => {
  try {
    const { paymentStatus, paymentMethod } = req.body;

    const order = await Order.findOne({ slug: req.params.orderId.toLowerCase() });

    if (!order) {
      const error = new Error("Order not found.");
      error.statusCode = 404;
      throw error;
    }

    if (typeof paymentStatus !== "undefined") {
      if (!PAYMENT_STATUS_VALUES.includes(paymentStatus)) {
        const error = new Error("Please choose a valid payment status.");
        error.statusCode = 400;
        throw error;
      }

      order.payment.status = paymentStatus;
    }

    if (typeof paymentMethod === "string" && paymentMethod.trim()) {
      order.payment.method = paymentMethod.trim();
    }

    await order.save();

    res.status(200).json({
      success: true,
      message: "Payment details updated successfully.",
      order: formatOrder(order),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOrders,
  getOrder,
  updateOrderStatus,
  updateOrderPayment,
};
