const express = require("express");
const { getHealthStatus } = require("../../controllers/v1/health.controller");

const router = express.Router();

router.get("/", getHealthStatus);

module.exports = router;
