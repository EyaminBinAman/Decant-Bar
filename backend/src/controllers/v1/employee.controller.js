const User = require("../../models/v1/User");
const { USER_ROLES } = require("../../config/roles");

const EMPLOYEE_ROLES = [
  USER_ROLES.EDITOR,
  USER_ROLES.MANAGER,
  USER_ROLES.ACCOUNTANT,
  USER_ROLES.DELIVERY_MAN,
  USER_ROLES.INVENTORY_MANAGER,
];

const ACCESS_LEVEL_VALUES = ["Full Access", "Operational Access", "Custom Access"];

const parseBoolean = (value, fallback = false) => {
  if (typeof value === "undefined") {
    return fallback;
  }

  return value === true || value === "true";
};

const parseSections = (value) => {
  if (Array.isArray(value)) {
    return value.filter(Boolean);
  }

  if (typeof value !== "string") {
    return [];
  }

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
  } catch {
    return [];
  }
};

const getUploadedPath = (files, fieldName) => {
  const file = files?.[fieldName]?.[0];
  return file ? `/uploads/images/${file.filename}` : "";
};

const ensureValidEmployeeRole = (role) => {
  if (!EMPLOYEE_ROLES.includes(role)) {
    const error = new Error("Please choose a valid employee role.");
    error.statusCode = 400;
    throw error;
  }
};

const ensureValidAccessLevel = (accessLevel) => {
  if (!ACCESS_LEVEL_VALUES.includes(accessLevel)) {
    const error = new Error("Please choose a valid access level.");
    error.statusCode = 400;
    throw error;
  }
};

const formatEmployee = (employee) => employee.toSafeObject();

const getEmployees = async (_req, res, next) => {
  try {
    const [employees, totalEmployees, activeEmployees, customAccessEmployees] = await Promise.all([
      User.find({ role: { $in: EMPLOYEE_ROLES } }).sort({ createdAt: -1 }),
      User.countDocuments({ role: { $in: EMPLOYEE_ROLES } }),
      User.countDocuments({ role: { $in: EMPLOYEE_ROLES }, isActive: true }),
      User.countDocuments({
        role: { $in: EMPLOYEE_ROLES },
        accessLevel: "Custom Access",
      }),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalEmployees,
        activeEmployees,
        customAccessEmployees,
      },
      employees: employees.map(formatEmployee),
    });
  } catch (error) {
    next(error);
  }
};

const getEmployee = async (req, res, next) => {
  try {
    const employee = await User.findOne({
      _id: req.params.employeeId,
      role: { $in: EMPLOYEE_ROLES },
    });

    if (!employee) {
      const error = new Error("Employee not found.");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      employee: formatEmployee(employee),
    });
  } catch (error) {
    next(error);
  }
};

const createEmployee = async (req, res, next) => {
  try {
    const {
      name,
      role,
      phone,
      email,
      password,
      address = "",
      accessLevel,
    } = req.body;
    const accessSections = parseSections(req.body.accessSections);

    if (!name || !role || !phone || !email || !password || !accessLevel) {
      const error = new Error("Name, role, phone, email, password, and access level are required.");
      error.statusCode = 400;
      throw error;
    }

    ensureValidEmployeeRole(role);
    ensureValidAccessLevel(accessLevel);

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      const error = new Error("An account with this email already exists.");
      error.statusCode = 409;
      throw error;
    }

    const image = getUploadedPath(req.files, "employeeImage");
    const nidImage = getUploadedPath(req.files, "nidImage");

    const employee = await User.create({
      name: name.trim(),
      role,
      phone: phone.trim(),
      email: normalizedEmail,
      password,
      address: address.trim(),
      accessLevel,
      accessSections,
      image,
      nidImage,
      isActive: parseBoolean(req.body.isActive, true),
      isVerified: true,
    });

    res.status(201).json({
      success: true,
      message: "Employee created successfully.",
      employee: formatEmployee(employee),
    });
  } catch (error) {
    next(error);
  }
};

const updateEmployee = async (req, res, next) => {
  try {
    const employee = await User.findOne({
      _id: req.params.employeeId,
      role: { $in: EMPLOYEE_ROLES },
    }).select("+password");

    if (!employee) {
      const error = new Error("Employee not found.");
      error.statusCode = 404;
      throw error;
    }

    const {
      name,
      role,
      phone,
      email,
      password,
      address,
      accessLevel,
    } = req.body;

    if (role) {
      ensureValidEmployeeRole(role);
      employee.role = role;
    }

    if (accessLevel) {
      ensureValidAccessLevel(accessLevel);
      employee.accessLevel = accessLevel;
    }

    if (typeof name === "string") employee.name = name.trim();
    if (typeof phone === "string") employee.phone = phone.trim();
    if (typeof address === "string") employee.address = address.trim();
    if (typeof req.body.isActive !== "undefined") {
      employee.isActive = parseBoolean(req.body.isActive, employee.isActive);
    }

    if (typeof email === "string" && email.trim()) {
      const normalizedEmail = email.toLowerCase().trim();

      if (normalizedEmail !== employee.email) {
        const existingUser = await User.findOne({
          email: normalizedEmail,
          _id: { $ne: employee._id },
        });

        if (existingUser) {
          const error = new Error("An account with this email already exists.");
          error.statusCode = 409;
          throw error;
        }
      }

      employee.email = normalizedEmail;
    }

    if (typeof password === "string" && password.trim()) {
      employee.password = password.trim();
    }

    if (typeof req.body.accessSections !== "undefined") {
      employee.accessSections = parseSections(req.body.accessSections);
    }

    const image = getUploadedPath(req.files, "employeeImage");
    const nidImage = getUploadedPath(req.files, "nidImage");

    if (image) {
      employee.image = image;
    }

    if (nidImage) {
      employee.nidImage = nidImage;
    }

    await employee.save();

    res.status(200).json({
      success: true,
      message: "Employee updated successfully.",
      employee: formatEmployee(employee),
    });
  } catch (error) {
    next(error);
  }
};

const deleteEmployee = async (req, res, next) => {
  try {
    const employee = await User.findOneAndDelete({
      _id: req.params.employeeId,
      role: { $in: EMPLOYEE_ROLES },
    });

    if (!employee) {
      const error = new Error("Employee not found.");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      message: "Employee deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  ACCESS_LEVEL_VALUES,
  EMPLOYEE_ROLES,
  getEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee,
};
