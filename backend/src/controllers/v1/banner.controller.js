const Banner = require("../../models/v1/Banner");

const parseBoolean = (value, fallback = false) => {
  if (typeof value === "undefined") {
    return fallback;
  }

  return value === true || value === "true";
};

const getImagePath = (file) => (file ? `/uploads/images/${file.filename}` : "");

const formatBanner = (banner) => ({
  id: banner._id,
  title: banner.title,
  description: banner.description,
  route: banner.route,
  sliderOrder: banner.sliderOrder,
  image: banner.image,
  isActive: banner.isActive,
  createdAt: banner.createdAt,
  updatedAt: banner.updatedAt,
});

const getBanners = async (_req, res, next) => {
  try {
    const banners = await Banner.find({}).sort({ sliderOrder: 1, createdAt: -1 });

    res.status(200).json({
      success: true,
      banners: banners.map(formatBanner),
    });
  } catch (error) {
    next(error);
  }
};

const getBanner = async (req, res, next) => {
  try {
    const banner = await Banner.findById(req.params.bannerId);

    if (!banner) {
      const error = new Error("Banner not found.");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      banner: formatBanner(banner),
    });
  } catch (error) {
    next(error);
  }
};

const createBanner = async (req, res, next) => {
  try {
    const { title, description = "", route, sliderOrder = 1 } = req.body;

    if (!title || !route) {
      const error = new Error("Banner title and route are required.");
      error.statusCode = 400;
      throw error;
    }

    const banner = await Banner.create({
      title: title.trim(),
      description: description.trim(),
      route: route.trim(),
      sliderOrder: Number(sliderOrder) || 1,
      image: getImagePath(req.file),
      isActive: parseBoolean(req.body.isActive, true),
    });

    res.status(201).json({
      success: true,
      message: "Banner created successfully.",
      banner: formatBanner(banner),
    });
  } catch (error) {
    next(error);
  }
};

const updateBanner = async (req, res, next) => {
  try {
    const banner = await Banner.findById(req.params.bannerId);

    if (!banner) {
      const error = new Error("Banner not found.");
      error.statusCode = 404;
      throw error;
    }

    if (typeof req.body.title === "string" && req.body.title.trim()) banner.title = req.body.title.trim();
    if (typeof req.body.description === "string") banner.description = req.body.description.trim();
    if (typeof req.body.route === "string" && req.body.route.trim()) banner.route = req.body.route.trim();
    if (typeof req.body.sliderOrder !== "undefined") banner.sliderOrder = Number(req.body.sliderOrder) || banner.sliderOrder;
    if (typeof req.body.isActive !== "undefined") banner.isActive = parseBoolean(req.body.isActive, banner.isActive);

    const imagePath = getImagePath(req.file);
    if (imagePath) {
      banner.image = imagePath;
    }

    await banner.save();

    res.status(200).json({
      success: true,
      message: "Banner updated successfully.",
      banner: formatBanner(banner),
    });
  } catch (error) {
    next(error);
  }
};

const deleteBanner = async (req, res, next) => {
  try {
    const banner = await Banner.findByIdAndDelete(req.params.bannerId);

    if (!banner) {
      const error = new Error("Banner not found.");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      message: "Banner deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBanners,
  getBanner,
  createBanner,
  updateBanner,
  deleteBanner,
};
