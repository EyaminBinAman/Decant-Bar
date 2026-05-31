const Brand = require("../../models/v1/Brand");
const Product = require("../../models/v1/Product");
const { slugify } = require("../../utils/v1/slugify");

const getImagePath = (file) => (file ? `/uploads/images/${file.filename}` : "");

const getBrands = async (_req, res, next) => {
  try {
    const brands = await Brand.find().sort({ createdAt: -1 }).lean();
    const productCounts = await Product.aggregate([
      { $group: { _id: "$brand", totalProducts: { $sum: 1 } } },
    ]);
    const countMap = new Map(productCounts.map((item) => [String(item._id), item.totalProducts]));

    res.status(200).json({
      success: true,
      brands: brands.map((brand) => ({
        ...brand,
        totalProducts: countMap.get(String(brand._id)) || 0,
      })),
    });
  } catch (error) {
    next(error);
  }
};

const getBrand = async (req, res, next) => {
  try {
    const brand = await Brand.findById(req.params.brandId);

    if (!brand) {
      const error = new Error("Brand not found.");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      brand,
    });
  } catch (error) {
    next(error);
  }
};

const createBrand = async (req, res, next) => {
  try {
    const { name, description = "", isActive = true } = req.body;

    if (!name) {
      const error = new Error("Brand name is required.");
      error.statusCode = 400;
      throw error;
    }

    const brand = await Brand.create({
      name,
      slug: slugify(name),
      description,
      image: getImagePath(req.file),
      isActive,
    });

    res.status(201).json({
      success: true,
      message: "Brand created successfully.",
      brand,
    });
  } catch (error) {
    if (error.code === 11000) {
      error.message = "A brand with this name already exists.";
      error.statusCode = 409;
    }

    next(error);
  }
};

const updateBrand = async (req, res, next) => {
  try {
    const { name, description, isActive } = req.body;
    const brand = await Brand.findById(req.params.brandId);

    if (!brand) {
      const error = new Error("Brand not found.");
      error.statusCode = 404;
      throw error;
    }

    if (name) {
      brand.name = name;
      brand.slug = slugify(name);
    }

    if (typeof description === "string") {
      brand.description = description;
    }

    if (typeof isActive !== "undefined") {
      brand.isActive = isActive === true || isActive === "true";
    }

    if (req.file) {
      brand.image = getImagePath(req.file);
    }

    await brand.save();

    res.status(200).json({
      success: true,
      message: "Brand updated successfully.",
      brand,
    });
  } catch (error) {
    if (error.code === 11000) {
      error.message = "A brand with this name already exists.";
      error.statusCode = 409;
    }

    next(error);
  }
};

const deleteBrand = async (req, res, next) => {
  try {
    const productCount = await Product.countDocuments({ brand: req.params.brandId });

    if (productCount > 0) {
      const error = new Error("Cannot delete a brand that has products.");
      error.statusCode = 400;
      throw error;
    }

    const brand = await Brand.findByIdAndDelete(req.params.brandId);

    if (!brand) {
      const error = new Error("Brand not found.");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      message: "Brand deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBrands,
  getBrand,
  createBrand,
  updateBrand,
  deleteBrand,
};
