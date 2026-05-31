const buildVerificationOtpEmailTemplate = ({ name, otp, expiresInMinutes }) => {
  const safeName = name || "there";

  return {
    subject: "Verify your email",
    html: `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>Email Verification</title>
        </head>
        <body style="margin:0;padding:0;background-color:#08090b;font-family:Arial,Helvetica,sans-serif;color:#f5f1fb;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#08090b;padding:32px 16px;">
            <tr>
              <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;border:1px solid rgba(212,187,255,0.18);background:linear-gradient(180deg,#111216 0%,#0b0c0f 100%);box-shadow:0 0 48px rgba(212,187,255,0.12);">
                  <tr>
                    <td style="padding:40px 40px 28px 40px;text-align:center;background:radial-gradient(circle at top,rgba(212,187,255,0.18),rgba(10,11,14,0) 55%);">
                      <div style="font-size:11px;letter-spacing:0.35em;text-transform:uppercase;color:#ffffffb8;">The</div>
                      <div style="margin-top:10px;font-size:38px;line-height:1;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#d4bbff;">
                        Decant Bar
                      </div>
                      <div style="margin-top:10px;font-size:12px;letter-spacing:0.22em;color:#ffffffb8;">By Azad</div>
                      <div style="margin-top:18px;font-size:10px;letter-spacing:0.28em;text-transform:uppercase;color:#aed500;">
                        Email Verification
                      </div>
                    </td>
                  </tr>

                  <tr>
                    <td style="padding:0 40px 40px 40px;">
                      <div style="border:1px solid rgba(212,187,255,0.12);background:rgba(255,255,255,0.02);padding:32px;">
                        <h1 style="margin:0;font-size:30px;line-height:1.2;font-weight:600;color:#f7f4fb;">
                          Confirm Your Archive Access
                        </h1>
                        <p style="margin:18px 0 0 0;font-size:15px;line-height:1.8;color:#c9c4d3;">
                          Hello ${safeName},
                        </p>
                        <p style="margin:12px 0 0 0;font-size:15px;line-height:1.8;color:#c9c4d3;">
                          Use the verification code below to complete your signup and unlock your fragrance archive.
                        </p>

                        <div style="margin:28px 0;padding:22px 16px;border:1px solid rgba(174,213,0,0.22);background:linear-gradient(180deg,rgba(174,213,0,0.08),rgba(212,187,255,0.06));text-align:center;">
                          <div style="font-size:11px;letter-spacing:0.28em;text-transform:uppercase;color:#aed500;">
                            One-Time Password
                          </div>
                          <div style="margin-top:12px;font-size:42px;line-height:1;font-weight:700;letter-spacing:0.38em;color:#ffffff;">
                            ${otp}
                          </div>
                        </div>

                        <p style="margin:0;font-size:14px;line-height:1.8;color:#c9c4d3;">
                          This code expires in <span style="color:#d4bbff;font-weight:700;">${expiresInMinutes} minutes</span>.
                        </p>
                        <p style="margin:12px 0 0 0;font-size:14px;line-height:1.8;color:#8f899c;">
                          If you did not request this, you can safely ignore this email.
                        </p>
                      </div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
      </html>
    `,
    text: `The Decant Bar by Azad\n\nHello ${safeName},\nYour verification OTP is ${otp}.\nThis code expires in ${expiresInMinutes} minutes.`,
  };
};

const buildPasswordResetOtpEmailTemplate = ({ name, otp, expiresInMinutes }) => {
  const safeName = name || "there";

  return {
    subject: "Reset your password",
    html: `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>Password Reset</title>
        </head>
        <body style="margin:0;padding:0;background-color:#08090b;font-family:Arial,Helvetica,sans-serif;color:#f5f1fb;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#08090b;padding:32px 16px;">
            <tr>
              <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;border:1px solid rgba(212,187,255,0.18);background:linear-gradient(180deg,#111216 0%,#0b0c0f 100%);box-shadow:0 0 48px rgba(212,187,255,0.12);">
                  <tr>
                    <td style="padding:40px 40px 28px 40px;text-align:center;background:radial-gradient(circle at top,rgba(174,213,0,0.12),rgba(10,11,14,0) 55%);">
                      <div style="font-size:11px;letter-spacing:0.35em;text-transform:uppercase;color:#ffffffb8;">The</div>
                      <div style="margin-top:10px;font-size:38px;line-height:1;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#d4bbff;">
                        Decant Bar
                      </div>
                      <div style="margin-top:10px;font-size:12px;letter-spacing:0.22em;color:#ffffffb8;">By Azad</div>
                      <div style="margin-top:18px;font-size:10px;letter-spacing:0.28em;text-transform:uppercase;color:#aed500;">
                        Password Reset
                      </div>
                    </td>
                  </tr>

                  <tr>
                    <td style="padding:0 40px 40px 40px;">
                      <div style="border:1px solid rgba(212,187,255,0.12);background:rgba(255,255,255,0.02);padding:32px;">
                        <h1 style="margin:0;font-size:30px;line-height:1.2;font-weight:600;color:#f7f4fb;">
                          Reset Your Password
                        </h1>
                        <p style="margin:18px 0 0 0;font-size:15px;line-height:1.8;color:#c9c4d3;">
                          Hello ${safeName},
                        </p>
                        <p style="margin:12px 0 0 0;font-size:15px;line-height:1.8;color:#c9c4d3;">
                          Use the code below to verify your reset request before setting a new password.
                        </p>

                        <div style="margin:28px 0;padding:22px 16px;border:1px solid rgba(174,213,0,0.22);background:linear-gradient(180deg,rgba(174,213,0,0.08),rgba(212,187,255,0.06));text-align:center;">
                          <div style="font-size:11px;letter-spacing:0.28em;text-transform:uppercase;color:#aed500;">
                            Reset OTP
                          </div>
                          <div style="margin-top:12px;font-size:42px;line-height:1;font-weight:700;letter-spacing:0.38em;color:#ffffff;">
                            ${otp}
                          </div>
                        </div>

                        <p style="margin:0;font-size:14px;line-height:1.8;color:#c9c4d3;">
                          This code expires in <span style="color:#d4bbff;font-weight:700;">${expiresInMinutes} minutes</span>.
                        </p>
                        <p style="margin:12px 0 0 0;font-size:14px;line-height:1.8;color:#8f899c;">
                          If you did not request a password reset, you can ignore this email and keep your current password.
                        </p>
                      </div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
      </html>
    `,
    text: `The Decant Bar by Azad\n\nHello ${safeName},\nYour password reset OTP is ${otp}.\nThis code expires in ${expiresInMinutes} minutes.`,
  };
};

const buildProfileUpdateOtpEmailTemplate = ({
  name,
  otp,
  expiresInMinutes,
  targetLabel,
  targetValue,
}) => {
  const safeName = name || "there";

  return {
    subject: "Verify your profile update",
    html: `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>Profile Update Verification</title>
        </head>
        <body style="margin:0;padding:0;background-color:#08090b;font-family:Arial,Helvetica,sans-serif;color:#f5f1fb;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#08090b;padding:32px 16px;">
            <tr>
              <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;border:1px solid rgba(212,187,255,0.18);background:linear-gradient(180deg,#111216 0%,#0b0c0f 100%);box-shadow:0 0 48px rgba(212,187,255,0.12);">
                  <tr>
                    <td style="padding:40px 40px 28px 40px;text-align:center;background:radial-gradient(circle at top,rgba(212,187,255,0.18),rgba(10,11,14,0) 55%);">
                      <div style="font-size:11px;letter-spacing:0.35em;text-transform:uppercase;color:#ffffffb8;">The</div>
                      <div style="margin-top:10px;font-size:38px;line-height:1;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#d4bbff;">
                        Decant Bar
                      </div>
                      <div style="margin-top:10px;font-size:12px;letter-spacing:0.22em;color:#ffffffb8;">By Azad</div>
                      <div style="margin-top:18px;font-size:10px;letter-spacing:0.28em;text-transform:uppercase;color:#aed500;">
                        Profile Update Verification
                      </div>
                    </td>
                  </tr>

                  <tr>
                    <td style="padding:0 40px 40px 40px;">
                      <div style="border:1px solid rgba(212,187,255,0.12);background:rgba(255,255,255,0.02);padding:32px;">
                        <h1 style="margin:0;font-size:30px;line-height:1.2;font-weight:600;color:#f7f4fb;">
                          Confirm Your Contact Change
                        </h1>
                        <p style="margin:18px 0 0 0;font-size:15px;line-height:1.8;color:#c9c4d3;">
                          Hello ${safeName},
                        </p>
                        <p style="margin:12px 0 0 0;font-size:15px;line-height:1.8;color:#c9c4d3;">
                          Use the OTP below to confirm your requested ${targetLabel} update for <span style="color:#d4bbff;">${targetValue}</span>.
                        </p>

                        <div style="margin:28px 0;padding:22px 16px;border:1px solid rgba(174,213,0,0.22);background:linear-gradient(180deg,rgba(174,213,0,0.08),rgba(212,187,255,0.06));text-align:center;">
                          <div style="font-size:11px;letter-spacing:0.28em;text-transform:uppercase;color:#aed500;">
                            Verification OTP
                          </div>
                          <div style="margin-top:12px;font-size:42px;line-height:1;font-weight:700;letter-spacing:0.38em;color:#ffffff;">
                            ${otp}
                          </div>
                        </div>

                        <p style="margin:0;font-size:14px;line-height:1.8;color:#c9c4d3;">
                          This code expires in <span style="color:#d4bbff;font-weight:700;">${expiresInMinutes} minutes</span>.
                        </p>
                      </div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
      </html>
    `,
    text: `The Decant Bar by Azad\n\nHello ${safeName},\nYour OTP for verifying the ${targetLabel} change (${targetValue}) is ${otp}.\nThis code expires in ${expiresInMinutes} minutes.`,
  };
};

module.exports = {
  buildVerificationOtpEmailTemplate,
  buildPasswordResetOtpEmailTemplate,
  buildProfileUpdateOtpEmailTemplate,
};
