const { Order } = require("../../models/v1/Order");
const Product = require("../../models/v1/Product");
const Review = require("../../models/v1/Review");

const ACTIVE_ORDER_STATUSES = ["Pending", "Processing", "Shipped"];
const STATUS_TO_TONE = {
  Pending: "Pending",
  Processing: "Processing",
  Shipped: "Shipped",
  Delivered: "Delivered",
  Cancelled: "Cancelled",
};

const formatCurrency = (value) => `$${Number(value || 0).toFixed(0)}`;

const getDayLabel = (date) =>
  date.toLocaleDateString("en-US", { weekday: "short" });

const getRecentOrders = (orders) =>
  orders.slice(0, 5).map((order) => ({
    id: order.orderNumber.startsWith("#") ? order.orderNumber : `#${order.orderNumber}`,
    customer: order.customer?.name || "Unknown Customer",
    items: (order.items || [])
      .map((item) => `${item.name}${item.volume ? `, ${item.volume}` : ""}`)
      .join(" / "),
    amount: formatCurrency(order.pricing?.total || 0),
    status: STATUS_TO_TONE[order.status] || order.status,
  }));

const getWeeklySales = (orders) => {
  const today = new Date();
  const buckets = Array.from({ length: 7 }).map((_, index) => {
    const date = new Date(today);
    date.setHours(0, 0, 0, 0);
    date.setDate(today.getDate() - (6 - index));

    return {
      key: date.toISOString().slice(0, 10),
      day: getDayLabel(date),
      sales: 0,
      orders: 0,
    };
  });

  const bucketMap = new Map(buckets.map((bucket) => [bucket.key, bucket]));

  orders.forEach((order) => {
    const key = new Date(order.createdAt).toISOString().slice(0, 10);
    const bucket = bucketMap.get(key);

    if (!bucket) {
      return;
    }

    if (!["Cancelled", "Returned"].includes(order.status)) {
      bucket.sales += Number(order.pricing?.total || 0);
      bucket.orders += 1;
    }
  });

  return buckets;
};

const getDashboardSummary = async (_req, res, next) => {
  try {
    const [orders, lowStockProducts, recentReviews] = await Promise.all([
      Order.find({}).sort({ createdAt: -1 }),
      Product.find({}).populate("brand", "name").sort({ updatedAt: -1 }).limit(50),
      Review.find({})
        .populate("customer", "name")
        .populate("product", "name")
        .sort({ createdAt: -1 })
        .limit(3),
    ]);

    const placed = orders.filter((order) => order.status === "Pending").length;
    const confirmed = orders.filter((order) => order.status === "Processing").length;
    const packed = orders.filter((order) => order.status === "Shipped").length;
    const delivered = orders.filter((order) => order.status === "Delivered").length;
    const cancelled = orders.filter((order) => order.status === "Cancelled").length;

    const stockStatuses = lowStockProducts
      .map((product) => {
        const totalStock = (product.variants || []).reduce(
          (sum, variant) => sum + Number(variant.stock || 0),
          0,
        );

        let status = "Stable";
        if (totalStock <= 0 || product.isOutOfStock) {
          status = "Out Of Stock";
        } else if (totalStock <= Number(product.lowStockThreshold || 0)) {
          status = "Low Stock";
        } else if (totalStock <= Number(product.lowStockThreshold || 0) * 2) {
          status = "Monitor";
        }

        return {
          product: product.name,
          brand: product.brand?.name || "",
          stock: totalStock,
          status,
        };
      })
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 4);

    const reviews = recentReviews.map((review) => ({
      name: review.customer?.name || "Unknown Customer",
      product: review.product?.name || "Unknown Product",
      rating: review.rating,
      note: review.comment,
    }));

    res.status(200).json({
      success: true,
      cards: {
        placed,
        confirmed,
        packed,
        delivered,
        cancelled,
      },
      recentOrders: getRecentOrders(orders),
      stockStatuses,
      recentReviews: reviews,
      weeklySales: getWeeklySales(orders),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardSummary,
};
