const { Promo } = require("../../models/v1/Promo");

const parseBoolean = (value, fallback = false) => {
  if (typeof value === "undefined") {
    return fallback;
  }

  return value === true || value === "true";
};

const formatPromo = (promo) => ({
  id: promo._id,
  name: promo.name,
  usageLimit: promo.usageLimit,
  perUserLimit: promo.perUserLimit,
  createdAt: promo.createdAtCustom ? promo.createdAtCustom.toISOString().slice(0, 10) : "",
  expiresAt: promo.expiresAt ? promo.expiresAt.toISOString().slice(0, 10) : "",
  scope: promo.scope,
  target: promo.target,
  isActive: promo.isActive,
});

const getPromos = async (_req, res, next) => {
  try {
    const promos = await Promo.find({}).sort({ createdAtCustom: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      promos: promos.map(formatPromo),
    });
  } catch (error) {
    next(error);
  }
};

const getPromo = async (req, res, next) => {
  try {
    const promo = await Promo.findById(req.params.promoId);

    if (!promo) {
      const error = new Error("Promo not found.");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      promo: formatPromo(promo),
    });
  } catch (error) {
    next(error);
  }
};

const createPromo = async (req, res, next) => {
  try {
    const {
      name,
      usageLimit = 0,
      perUserLimit = 0,
      createdAt,
      expiresAt,
      scope = "All",
      target = "",
    } = req.body;

    if (!name || !createdAt || !expiresAt) {
      const error = new Error("Promo name, creation date, and expiry date are required.");
      error.statusCode = 400;
      throw error;
    }

    const promo = await Promo.create({
      name: name.trim().toUpperCase(),
      usageLimit: Number(usageLimit) || 0,
      perUserLimit: Number(perUserLimit) || 0,
      createdAtCustom: new Date(createdAt),
      expiresAt: new Date(expiresAt),
      scope,
      target: target.trim(),
      isActive: parseBoolean(req.body.isActive, true),
    });

    res.status(201).json({
      success: true,
      message: "Promo created successfully.",
      promo: formatPromo(promo),
    });
  } catch (error) {
    if (error.code === 11000) {
      error.message = "A promo with this name already exists.";
      error.statusCode = 409;
    }

    next(error);
  }
};

const updatePromo = async (req, res, next) => {
  try {
    const promo = await Promo.findById(req.params.promoId);

    if (!promo) {
      const error = new Error("Promo not found.");
      error.statusCode = 404;
      throw error;
    }

    if (typeof req.body.name === "string" && req.body.name.trim()) promo.name = req.body.name.trim().toUpperCase();
    if (typeof req.body.usageLimit !== "undefined") promo.usageLimit = Number(req.body.usageLimit) || 0;
    if (typeof req.body.perUserLimit !== "undefined") promo.perUserLimit = Number(req.body.perUserLimit) || 0;
    if (typeof req.body.createdAt === "string" && req.body.createdAt) promo.createdAtCustom = new Date(req.body.createdAt);
    if (typeof req.body.expiresAt === "string" && req.body.expiresAt) promo.expiresAt = new Date(req.body.expiresAt);
    if (typeof req.body.scope === "string" && req.body.scope) promo.scope = req.body.scope;
    if (typeof req.body.target === "string") promo.target = req.body.target.trim();
    if (typeof req.body.isActive !== "undefined") promo.isActive = parseBoolean(req.body.isActive, promo.isActive);

    await promo.save();

    res.status(200).json({
      success: true,
      message: "Promo updated successfully.",
      promo: formatPromo(promo),
    });
  } catch (error) {
    if (error.code === 11000) {
      error.message = "A promo with this name already exists.";
      error.statusCode = 409;
    }

    next(error);
  }
};

const deletePromo = async (req, res, next) => {
  try {
    const promo = await Promo.findByIdAndDelete(req.params.promoId);

    if (!promo) {
      const error = new Error("Promo not found.");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      message: "Promo deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPromos,
  getPromo,
  createPromo,
  updatePromo,
  deletePromo,
};
