const Product = require("../../models/v1/Product");
const Brand = require("../../models/v1/Brand");
const Category = require("../../models/v1/Category");
const { slugify, normalizeSlug } = require("../../utils/v1/slugify");
const mongoose = require("mongoose");

const getImagePaths = (files = []) =>
  files.map((file) => `/uploads/images/${file.filename}`);

const parseJsonField = (value, fallback) => {
  if (typeof value === "undefined") {
    return fallback;
  }

  if (typeof value !== "string") {
    return value;
  }

  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

const parseBoolean = (value, fallback = false) => {
  if (typeof value === "undefined") {
    return fallback;
  }

  return value === true || value === "true";
};

const formatProduct = (product) => {
  const variants = product.variants || [];
  const totalStock = variants.reduce((sum, variant) => sum + Number(variant.stock || 0), 0);
  const sellPrices = variants.map((variant) => Number(variant.sellPrice || 0));

  return {
    ...product.toObject(),
    totalStock,
    priceFrom: sellPrices.length ? Math.min(...sellPrices) : 0,
    priceTo: sellPrices.length ? Math.max(...sellPrices) : 0,
  };
};

const ensureCatalogReferences = async ({ brand, category }) => {
  const [brandExists, categoryExists] = await Promise.all([
    Brand.exists({ _id: brand }),
    Category.exists({ _id: category }),
  ]);

  if (!brandExists) {
    const error = new Error("Selected brand does not exist.");
    error.statusCode = 400;
    throw error;
  }

  if (!categoryExists) {
    const error = new Error("Selected category does not exist.");
    error.statusCode = 400;
    throw error;
  }
};

const getProducts = async (req, res, next) => {
  try {
    const {
      category,
      brand,
      featured,
      newArrival,
      active,
      search,
      sort = "-createdAt",
    } = req.query;
    const filter = {};

    if (category) filter.category = category;
    if (brand) filter.brand = brand;
    if (typeof featured !== "undefined") filter.isFeatured = featured === "true";
    if (typeof newArrival !== "undefined") filter.isNewArrival = newArrival === "true";
    if (typeof active !== "undefined") filter.isActive = active === "true";
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { productId: { $regex: search, $options: "i" } },
        { tags: { $regex: search, $options: "i" } },
      ];
    }

    const products = await Product.find(filter)
      .populate("brand", "name slug image")
      .populate("category", "name slug image")
      .sort(sort);

    res.status(200).json({
      success: true,
      products: products.map(formatProduct),
    });
  } catch (error) {
    next(error);
  }
};

const getProduct = async (req, res, next) => {
  try {
    const normalizedProductSlug = normalizeSlug(req.params.productId);
    const productQuery = mongoose.Types.ObjectId.isValid(req.params.productId)
      ? { $or: [{ _id: req.params.productId }, { slug: normalizedProductSlug }] }
      : { slug: normalizedProductSlug };
    const product = await Product.findOne(productQuery)
      .populate("brand", "name slug image")
      .populate("category", "name slug image");

    if (!product) {
      const error = new Error("Product not found.");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      product: formatProduct(product),
    });
  } catch (error) {
    next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const {
      productId,
      name,
      brand,
      category,
      description = "",
      lowStockThreshold = 5,
    } = req.body;
    const variants = parseJsonField(req.body.variants, []);
    const tags = parseJsonField(req.body.tags, []);

    if (!productId || !name || !brand || !category) {
      const error = new Error("Product ID, name, brand, and category are required.");
      error.statusCode = 400;
      throw error;
    }

    if (!Array.isArray(variants) || !variants.length) {
      const error = new Error("At least one product size variant is required.");
      error.statusCode = 400;
      throw error;
    }

    await ensureCatalogReferences({ brand, category });

    const product = await Product.create({
      productId,
      name,
      slug: slugify(name),
      brand,
      category,
      description,
      tags: Array.isArray(tags) ? tags : [],
      images: getImagePaths(req.files),
      variants,
      lowStockThreshold,
      isFeatured: parseBoolean(req.body.isFeatured),
      isNewArrival: parseBoolean(req.body.isNewArrival),
      isOutOfStock: parseBoolean(req.body.isOutOfStock),
      isActive: parseBoolean(req.body.isActive, true),
    });

    const populatedProduct = await product.populate([
      { path: "brand", select: "name slug image" },
      { path: "category", select: "name slug image" },
    ]);

    res.status(201).json({
      success: true,
      message: "Product created successfully.",
      product: formatProduct(populatedProduct),
    });
  } catch (error) {
    if (error.code === 11000) {
      error.message = "A product with this ID or name already exists.";
      error.statusCode = 409;
    }

    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.productId);

    if (!product) {
      const error = new Error("Product not found.");
      error.statusCode = 404;
      throw error;
    }

    const {
      productId,
      name,
      brand,
      category,
      description,
      lowStockThreshold,
    } = req.body;
    const variants = parseJsonField(req.body.variants, undefined);
    const tags = parseJsonField(req.body.tags, undefined);
    const existingImages = parseJsonField(req.body.existingImages, undefined);

    if (brand || category) {
      await ensureCatalogReferences({
        brand: brand || product.brand,
        category: category || product.category,
      });
    }

    if (productId) product.productId = productId;
    if (name) {
      product.name = name;
      product.slug = slugify(name);
    }
    if (brand) product.brand = brand;
    if (category) product.category = category;
    if (typeof description === "string") product.description = description;
    if (Array.isArray(tags)) product.tags = tags;
    if (Array.isArray(variants)) product.variants = variants;
    if (typeof lowStockThreshold !== "undefined") product.lowStockThreshold = lowStockThreshold;
    if (typeof req.body.isFeatured !== "undefined") {
      product.isFeatured = parseBoolean(req.body.isFeatured);
    }
    if (typeof req.body.isNewArrival !== "undefined") {
      product.isNewArrival = parseBoolean(req.body.isNewArrival);
    }
    if (typeof req.body.isOutOfStock !== "undefined") {
      product.isOutOfStock = parseBoolean(req.body.isOutOfStock);
    }
    if (typeof req.body.isActive !== "undefined") {
      product.isActive = parseBoolean(req.body.isActive);
    }

    const uploadedImages = getImagePaths(req.files);
    if (uploadedImages.length || Array.isArray(existingImages)) {
      product.images = [...(Array.isArray(existingImages) ? existingImages : product.images), ...uploadedImages];
    }

    await product.save();

    const populatedProduct = await product.populate([
      { path: "brand", select: "name slug image" },
      { path: "category", select: "name slug image" },
    ]);

    res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      product: formatProduct(populatedProduct),
    });
  } catch (error) {
    if (error.code === 11000) {
      error.message = "A product with this ID or name already exists.";
      error.statusCode = 409;
    }

    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.productId);

    if (!product) {
      const error = new Error("Product not found.");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
};
