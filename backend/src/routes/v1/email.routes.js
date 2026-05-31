const express = require("express");
const { sendTestEmail } = require("../../controllers/v1/email.controller");

const router = express.Router();

router.post("/test", sendTestEmail);

module.exports = router;
