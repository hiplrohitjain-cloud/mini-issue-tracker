
const escapeHtml = (value = "") => {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };

    return entities[character];
  });
};

const baseTemplate = (content) => {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </head>
      <body style="font-family: Arial, sans-serif; background: #f4f4f4; padding: 20px;">
        <div style="max-width: 600px; margin: auto; background: #ffffff; padding: 30px; border-radius: 8px;">
          ${content}
          <p style="margin-top: 30px; color: #777;">
            Regards,<br />
            Mini Issue Tracker Team
          </p>
        </div>
      </body>
    </html>
  `;
};

export const emailVerificationTemplate = (name, verificationUrl) => {
  return baseTemplate(`
    <h2>Verify your email address</h2>
    <p>Hello ${escapeHtml(name)},</p>
    <p>Thank you for registering. Please verify your email address by clicking below.</p>
    <a href="${escapeHtml(verificationUrl)}"
       style="display: inline-block; padding: 12px 20px; background: #2563eb; color: #ffffff; text-decoration: none; border-radius: 5px;">
      Verify Email
    </a>
    <p>This link will expire in 24 hours.</p>
    <p>If you did not create an account, you can ignore this email.</p>
  `);
};

export const passwordResetTemplate = (name, resetUrl) => {
  return baseTemplate(`
    <h2>Reset your password</h2>
    <p>Hello ${escapeHtml(name)},</p>
    <p>We received a request to reset your password.</p>
    <a href="${escapeHtml(resetUrl)}"
       style="display: inline-block; padding: 12px 20px; background: #2563eb; color: #ffffff; text-decoration: none; border-radius: 5px;">
      Reset Password
    </a>
    <p>This link will expire in 15 minutes.</p>
    <p>If you did not request a password reset, you can ignore this email.</p>
  `);
};

export const passwordChangedTemplate = (name) => {
  return baseTemplate(`
    <h2>Password changed successfully</h2>
    <p>Hello ${escapeHtml(name)},</p>
    <p>Your password has been changed successfully.</p>
    <p>If you did not make this change, please contact support immediately.</p>
  `);
};
