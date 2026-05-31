const Category = require("../../models/v1/Category");
const Product = require("../../models/v1/Product");
const { slugify } = require("../../utils/v1/slugify");

const getImagePath = (file) => (file ? `/uploads/images/${file.filename}` : "");

const getCategories = async (_req, res, next) => {
  try {
    const categories = await Category.find().sort({ createdAt: -1 }).lean();
    const productCounts = await Product.aggregate([
      { $group: { _id: "$category", totalProducts: { $sum: 1 } } },
    ]);
    const countMap = new Map(
      productCounts.map((item) => [String(item._id), item.totalProducts]),
    );

    res.status(200).json({
      success: true,
      categories: categories.map((category) => ({
        ...category,
        totalProducts: countMap.get(String(category._id)) || 0,
      })),
    });
  } catch (error) {
    next(error);
  }
};

const getCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.categoryId);

    if (!category) {
      const error = new Error("Category not found.");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      category,
    });
  } catch (error) {
    next(error);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, description = "", isActive = true } = req.body;

    if (!name) {
      const error = new Error("Category name is required.");
      error.statusCode = 400;
      throw error;
    }

    const slug = slugify(name);
    const category = await Category.create({
      name,
      slug,
      description,
      image: getImagePath(req.file),
      isActive,
    });

    res.status(201).json({
      success: true,
      message: "Category created successfully.",
      category,
    });
  } catch (error) {
    if (error.code === 11000) {
      error.message = "A category with this name already exists.";
      error.statusCode = 409;
    }

    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const { name, description, isActive } = req.body;
    const category = await Category.findById(req.params.categoryId);

    if (!category) {
      const error = new Error("Category not found.");
      error.statusCode = 404;
      throw error;
    }

    if (name) {
      category.name = name;
      category.slug = slugify(name);
    }

    if (typeof description === "string") {
      category.description = description;
    }

    if (typeof isActive !== "undefined") {
      category.isActive = isActive === true || isActive === "true";
    }

    if (req.file) {
      category.image = getImagePath(req.file);
    }

    await category.save();

    res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      category,
    });
  } catch (error) {
    if (error.code === 11000) {
      error.message = "A category with this name already exists.";
      error.statusCode = 409;
    }

    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const productCount = await Product.countDocuments({ category: req.params.categoryId });

    if (productCount > 0) {
      const error = new Error("Cannot delete a category that has products.");
      error.statusCode = 400;
      throw error;
    }

    const category = await Category.findByIdAndDelete(req.params.categoryId);

    if (!category) {
      const error = new Error("Category not found.");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      message: "Category deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
};
