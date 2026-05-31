const express = require("express");
const {
  createEmployee,
  deleteEmployee,
  getEmployee,
  getEmployees,
  updateEmployee,
} = require("../../controllers/v1/employee.controller");
const { USER_ROLES } = require("../../config/roles");
const { protect, authorize } = require("../../middleware/v1/auth");
const { imageFieldsUpload } = require("../../utils/v1/upload");

const router = express.Router();
const employeeImageFields = [
  { name: "employeeImage", maxCount: 1 },
  { name: "nidImage", maxCount: 1 },
];

router.use(protect, authorize(USER_ROLES.ADMIN));

router.get("/", getEmployees);
router.get("/:employeeId", getEmployee);
router.post("/", imageFieldsUpload(employeeImageFields), createEmployee);
router.patch("/:employeeId", imageFieldsUpload(employeeImageFields), updateEmployee);
router.delete("/:employeeId", deleteEmployee);

module.exports = router;
