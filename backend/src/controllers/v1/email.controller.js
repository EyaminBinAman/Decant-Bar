const resend = require("../../config/resend");

const requiredEmailEnvKeys = ["RESEND_FROM_EMAIL"];

requiredEmailEnvKeys.forEach((key) => {
  if (!process.env[key]) {
    throw new Error(`${key} is missing in the environment variables.`);
  }
});

const sendTestEmail = async (req, res, next) => {
  try {
    const to = req.body.to || process.env.RESEND_TEST_TO_EMAIL;
    const subject = req.body.subject || "Hello World";
    const html = req.body.html || "<strong>It works!</strong>";

    if (!to) {
      const error = new Error("A recipient email is required.");
      error.statusCode = 400;
      throw error;
    }

    const response = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL,
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
    });

    if (response.error) {
      const error = new Error(response.error.message || "Failed to send email.");
      error.statusCode = 400;
      throw error;
    }

    res.status(200).json({
      success: true,
      message: "Test email sent successfully.",
      data: response.data,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  sendTestEmail,
};
