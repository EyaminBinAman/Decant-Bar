const express = require("express");
const analyticsRouter = require("./analytics.routes");
const authRouter = require("./auth.routes");
const bannerRouter = require("./banner.routes");
const brandRouter = require("./brand.routes");
const categoryRouter = require("./category.routes");
const customerRouter = require("./customer.routes");
const dashboardRouter = require("./dashboard.routes");
const emailRouter = require("./email.routes");
const employeeRouter = require("./employee.routes");
const healthRouter = require("./health.routes");
const loveNotesRouter = require("./loveNotes.routes");
const orderRouter = require("./order.routes");
const productRouter = require("./product.routes");
const promoRouter = require("./promo.routes");
const reviewRouter = require("./review.routes");

const router = express.Router();

router.use("/auth", authRouter);
router.use("/analytics", analyticsRouter);
router.use("/banners", bannerRouter);
router.use("/brands", brandRouter);
router.use("/categories", categoryRouter);
router.use("/customers", customerRouter);
router.use("/dashboard", dashboardRouter);
router.use("/email", emailRouter);
router.use("/employees", employeeRouter);
router.use("/health", healthRouter);
router.use("/love-notes", loveNotesRouter);
router.use("/orders", orderRouter);
router.use("/products", productRouter);
router.use("/promos", promoRouter);
router.use("/reviews", reviewRouter);

module.exports = router;
