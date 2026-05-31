const getHealthStatus = (_req, res) => {
  res.status(200).json({
    success: true,
    version: "v1",
    message: "Backend API is healthy.",
    timestamp: new Date().toISOString(),
  });
};

module.exports = {
  getHealthStatus,
};
