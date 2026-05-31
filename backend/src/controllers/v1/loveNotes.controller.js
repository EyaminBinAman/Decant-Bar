const LoveNotesPackage = require("../../models/v1/LoveNotesPackage");
const Product = require("../../models/v1/Product");

const parseBoolean = (value, fallback = false) => {
  if (typeof value === "undefined") {
    return fallback;
  }

  return value === true || value === "true";
};

const getImagePath = (file) => (file ? `/uploads/images/${file.filename}` : "");

const parseIncludedItems = (value) => {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value !== "string") {
    return [];
  }

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const formatLoveNotesPackage = (giftPackage) => ({
  id: giftPackage._id,
  title: giftPackage.title,
  theme: giftPackage.theme,
  price: giftPackage.price,
  sliderOrder: giftPackage.sliderOrder,
  customMessageEnabled: giftPackage.customMessageEnabled,
  featured: giftPackage.isFeatured,
  active: giftPackage.isActive,
  image: giftPackage.image,
  includedItems: (giftPackage.includedItems || []).map((item) => ({
    product: item.product?._id || item.product,
    productName: item.product?.name || "",
    productId: item.product?.productId || "",
    sizeMl: item.sizeMl,
    quantity: item.quantity,
    buyPrice: item.buyPrice,
    sellPrice: item.sellPrice,
  })),
});

const hydrateIncludedItems = async (items) => {
  const normalizedItems = items.map((item) => ({
    product: item.product,
    sizeMl: Number(item.sizeMl),
    quantity: Number(item.quantity) || 1,
  }));
  const productIds = [...new Set(normalizedItems.map((item) => String(item.product)).filter(Boolean))];
  const products = await Product.find({ _id: { $in: productIds } });
  const productMap = new Map(products.map((product) => [String(product._id), product]));

  return normalizedItems.map((item) => {
    const product = productMap.get(String(item.product));

    if (!product) {
      const error = new Error("One or more selected products do not exist.");
      error.statusCode = 400;
      throw error;
    }

    const variant = (product.variants || []).find(
      (entry) => Number(entry.sizeMl) === Number(item.sizeMl),
    );

    if (!variant) {
      const error = new Error("One or more selected product variants do not exist.");
      error.statusCode = 400;
      throw error;
    }

    return {
      product: product._id,
      sizeMl: Number(variant.sizeMl),
      quantity: Number(item.quantity) || 1,
      buyPrice: Number(variant.buyPrice || 0),
      sellPrice: Number(variant.sellPrice || 0),
    };
  });
};

const getLoveNotesPackages = async (_req, res, next) => {
  try {
    const packages = await LoveNotesPackage.find({})
      .populate("includedItems.product", "name productId")
      .sort({ sliderOrder: 1, createdAt: -1 });

    res.status(200).json({
      success: true,
      packages: packages.map(formatLoveNotesPackage),
    });
  } catch (error) {
    next(error);
  }
};

const getLoveNotesPackage = async (req, res, next) => {
  try {
    const giftPackage = await LoveNotesPackage.findById(req.params.packageId).populate(
      "includedItems.product",
      "name productId",
    );

    if (!giftPackage) {
      const error = new Error("Love Notes package not found.");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      package: formatLoveNotesPackage(giftPackage),
    });
  } catch (error) {
    next(error);
  }
};

const createLoveNotesPackage = async (req, res, next) => {
  try {
    const { title, theme = "", price, sliderOrder = 1 } = req.body;
    const includedItems = parseIncludedItems(req.body.includedItems);

    if (!title || typeof price === "undefined") {
      const error = new Error("Package title and price are required.");
      error.statusCode = 400;
      throw error;
    }

    if (!includedItems.length) {
      const error = new Error("At least one included product is required.");
      error.statusCode = 400;
      throw error;
    }

    const hydratedItems = await hydrateIncludedItems(includedItems);

    const giftPackage = await LoveNotesPackage.create({
      title: title.trim(),
      theme: theme.trim(),
      price: Number(price) || 0,
      sliderOrder: Number(sliderOrder) || 1,
      customMessageEnabled: parseBoolean(req.body.customMessageEnabled, true),
      isFeatured: parseBoolean(req.body.featured),
      isActive: parseBoolean(req.body.active, true),
      image: getImagePath(req.file),
      includedItems: hydratedItems,
    });

    const populatedPackage = await giftPackage.populate("includedItems.product", "name productId");

    res.status(201).json({
      success: true,
      message: "Love Notes package created successfully.",
      package: formatLoveNotesPackage(populatedPackage),
    });
  } catch (error) {
    next(error);
  }
};

const updateLoveNotesPackage = async (req, res, next) => {
  try {
    const giftPackage = await LoveNotesPackage.findById(req.params.packageId);

    if (!giftPackage) {
      const error = new Error("Love Notes package not found.");
      error.statusCode = 404;
      throw error;
    }

    if (typeof req.body.title === "string" && req.body.title.trim()) giftPackage.title = req.body.title.trim();
    if (typeof req.body.theme === "string") giftPackage.theme = req.body.theme.trim();
    if (typeof req.body.price !== "undefined") giftPackage.price = Number(req.body.price) || 0;
    if (typeof req.body.sliderOrder !== "undefined") giftPackage.sliderOrder = Number(req.body.sliderOrder) || 1;
    if (typeof req.body.customMessageEnabled !== "undefined") {
      giftPackage.customMessageEnabled = parseBoolean(
        req.body.customMessageEnabled,
        giftPackage.customMessageEnabled,
      );
    }
    if (typeof req.body.featured !== "undefined") {
      giftPackage.isFeatured = parseBoolean(req.body.featured, giftPackage.isFeatured);
    }
    if (typeof req.body.active !== "undefined") {
      giftPackage.isActive = parseBoolean(req.body.active, giftPackage.isActive);
    }

    if (typeof req.body.includedItems !== "undefined") {
      const includedItems = parseIncludedItems(req.body.includedItems);
      giftPackage.includedItems = await hydrateIncludedItems(includedItems);
    }

    const imagePath = getImagePath(req.file);
    if (imagePath) {
      giftPackage.image = imagePath;
    }

    await giftPackage.save();

    const populatedPackage = await giftPackage.populate("includedItems.product", "name productId");

    res.status(200).json({
      success: true,
      message: "Love Notes package updated successfully.",
      package: formatLoveNotesPackage(populatedPackage),
    });
  } catch (error) {
    next(error);
  }
};

const deleteLoveNotesPackage = async (req, res, next) => {
  try {
    const giftPackage = await LoveNotesPackage.findByIdAndDelete(req.params.packageId);

    if (!giftPackage) {
      const error = new Error("Love Notes package not found.");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      message: "Love Notes package deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getLoveNotesPackages,
  getLoveNotesPackage,
  createLoveNotesPackage,
  updateLoveNotesPackage,
  deleteLoveNotesPackage,
};
