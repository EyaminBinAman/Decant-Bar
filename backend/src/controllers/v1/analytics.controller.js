const { Order } = require("../../models/v1/Order");
const { startOfWeek, startOfMonth, startOfYear, subDays, subWeeks, subMonths, subYears } = {
  startOfWeek: (date) => {
    const clone = new Date(date);
    const day = clone.getDay();
    const diff = clone.getDate() - day + (day === 0 ? -6 : 1);
    clone.setDate(diff);
    clone.setHours(0, 0, 0, 0);
    return clone;
  },
  startOfMonth: (date) => {
    const clone = new Date(date);
    clone.setDate(1);
    clone.setHours(0, 0, 0, 0);
    return clone;
  },
  startOfYear: (date) => {
    const clone = new Date(date);
    clone.setMonth(0, 1);
    clone.setHours(0, 0, 0, 0);
    return clone;
  },
  subDays: (date, count) => {
    const clone = new Date(date);
    clone.setDate(clone.getDate() - count);
    return clone;
  },
  subWeeks: (date, count) => {
    const clone = new Date(date);
    clone.setDate(clone.getDate() - count * 7);
    return clone;
  },
  subMonths: (date, count) => {
    const clone = new Date(date);
    clone.setMonth(clone.getMonth() - count);
    return clone;
  },
  subYears: (date, count) => {
    const clone = new Date(date);
    clone.setFullYear(clone.getFullYear() - count);
    return clone;
  },
};

const periodConfigs = {
  daily: {
    label: "Daily",
    bucketCount: 7,
    getBucketStart: (date) => {
      const clone = new Date(date);
      clone.setHours(0, 0, 0, 0);
      return clone;
    },
    getInitialStart: (now) => {
      const end = new Date(now);
      end.setHours(0, 0, 0, 0);
      return subDays(end, 6);
    },
    shift: (date, index) => subDays(date, -index),
    labelFor: (date) => date.toLocaleDateString("en-US", { weekday: "short" }),
  },
  weekly: {
    label: "Weekly",
    bucketCount: 7,
    getBucketStart: startOfWeek,
    getInitialStart: (now) => subWeeks(startOfWeek(now), 6),
    shift: (date, index) => subWeeks(date, -index),
    labelFor: (_date, index) => `W${index + 1}`,
  },
  monthly: {
    label: "Monthly",
    bucketCount: 7,
    getBucketStart: startOfMonth,
    getInitialStart: (now) => subMonths(startOfMonth(now), 6),
    shift: (date, index) => subMonths(date, -index),
    labelFor: (date) => date.toLocaleDateString("en-US", { month: "short" }),
  },
  yearly: {
    label: "Yearly",
    bucketCount: 7,
    getBucketStart: startOfYear,
    getInitialStart: (now) => subYears(startOfYear(now), 6),
    shift: (date, index) => subYears(date, -index),
    labelFor: (date) => String(date.getFullYear()),
  },
};

const formatCurrency = (value) =>
  `$${Number(value || 0).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

const getSalesReport = async (req, res, next) => {
  try {
    const period = periodConfigs[String(req.query.period || "weekly")] || periodConfigs.weekly;
    const now = new Date();
    const start = period.getInitialStart(now);
    const buckets = Array.from({ length: period.bucketCount }).map((_, index) => {
      const bucketStart = period.shift(start, index);
      const normalizedStart = period.getBucketStart(bucketStart);

      return {
        key: normalizedStart.toISOString().slice(0, 10),
        label: period.labelFor(normalizedStart, index),
        value: 0,
      };
    });
    const bucketMap = new Map(buckets.map((bucket) => [bucket.key, bucket]));

    const orders = await Order.find({
      createdAt: { $gte: start },
      status: { $nin: ["Cancelled", "Returned"] },
    })
      .populate({
        path: "items.product",
        select: "name category brand",
        populate: [
          { path: "category", select: "name" },
          { path: "brand", select: "name" },
        ],
      })
      .sort({ createdAt: -1 });

    let totalSales = 0;
    let totalRevenue = 0;
    let totalOrders = 0;
    let totalCost = 0;

    const categoryMap = new Map();
    const productMap = new Map();
    const brandMap = new Map();

    orders.forEach((order) => {
      totalOrders += 1;
      const orderRevenue = Number(order.pricing?.total || 0);
      totalRevenue += orderRevenue;

      const bucketKey = period.getBucketStart(new Date(order.createdAt)).toISOString().slice(0, 10);
      const bucket = bucketMap.get(bucketKey);
      if (bucket) {
        bucket.value += orderRevenue;
      }

      (order.items || []).forEach((item) => {
        const qty = Number(item.quantity || 0);
        const price = Number(item.price || 0);
        const itemRevenue = qty * price;

        totalSales += qty;
        totalCost += itemRevenue * 0.65;

        const productKey = item.product?.name || item.name || "Unknown Product";
        const brandKey =
          item.product?.brand?.name || item.brand || "Unknown Brand";
        const categoryKey =
          item.product?.category?.name || "Uncategorized";

        const productEntry = productMap.get(productKey) || { name: productKey, sales: 0, revenue: 0 };
        productEntry.sales += qty;
        productEntry.revenue += itemRevenue;
        productMap.set(productKey, productEntry);

        const brandEntry = brandMap.get(brandKey) || { name: brandKey, units: 0, revenue: 0 };
        brandEntry.units += qty;
        brandEntry.revenue += itemRevenue;
        brandMap.set(brandKey, brandEntry);

        categoryMap.set(categoryKey, (categoryMap.get(categoryKey) || 0) + itemRevenue);
      });
    });

    const categoryTotal = [...categoryMap.values()].reduce((sum, value) => sum + value, 0) || 1;
    const fallbackCategories =
      categoryMap.size > 0
        ? [...categoryMap.entries()]
        : [
            ["Men", 0],
            ["Women", 0],
            ["Unisex", 0],
          ];

    const categoryPalette = ["#d4bbff", "#aed500", "#7dd3fc", "#fb7185", "#f59e0b"];

    res.status(200).json({
      success: true,
      report: {
        label: period.label,
        totalSales,
        totalRevenue: formatCurrency(totalRevenue),
        profit: formatCurrency(totalRevenue - totalCost),
        totalOrders,
        bars: buckets,
        categoryShare: fallbackCategories.map(([label, value], index) => ({
          label,
          value: Math.round((Number(value || 0) / categoryTotal) * 100),
          color: categoryPalette[index % categoryPalette.length],
        })),
        topProducts: [...productMap.values()]
          .sort((a, b) => b.revenue - a.revenue)
          .slice(0, 3)
          .map((product) => ({
            name: product.name,
            sales: product.sales,
            revenue: formatCurrency(product.revenue),
          })),
        topBrands: [...brandMap.values()]
          .sort((a, b) => b.revenue - a.revenue)
          .slice(0, 3)
          .map((brand) => ({
            name: brand.name,
            units: brand.units,
            revenue: formatCurrency(brand.revenue),
          })),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSalesReport,
};
