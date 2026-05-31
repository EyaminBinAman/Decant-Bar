const User = require("../../models/v1/User");
const { USER_ROLES } = require("../../config/roles");

const formatCustomer = (customer) => ({
  id: customer._id,
  name: customer.name,
  email: customer.email,
  phone: customer.phone,
  image: customer.image,
  isVerified: customer.isVerified,
  isActive: customer.isActive,
  firstSignupAt: customer.createdAt,
  lastLoginAt: customer.lastLoginAt,
  address: customer.address,
});

const getCustomers = async (req, res, next) => {
  try {
    const search = String(req.query.search || "").trim();
    const filter = { role: USER_ROLES.USER };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
    }

    const weekStart = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [customers, totalCustomers, verifiedCustomers, newThisWeek] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }),
      User.countDocuments({ role: USER_ROLES.USER }),
      User.countDocuments({ role: USER_ROLES.USER, isVerified: true }),
      User.countDocuments({ role: USER_ROLES.USER, createdAt: { $gte: weekStart } }),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalCustomers,
        verifiedCustomers,
        newThisWeek,
      },
      customers: customers.map(formatCustomer),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCustomers,
};
