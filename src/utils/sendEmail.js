import nodemailer from "nodemailer";

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendEmail(formName, data) {
  // FIX: Create transporter INSIDE function, after .env is loaded
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const rows = Object.entries(data)
    .map(([key, value]) => `<tr><td style="padding:8px;border:1px solid #ddd"><b>${escapeHtml(key)}</b></td><td style="padding:8px;border:1px solid #ddd">${escapeHtml(value)}</td></tr>`)
    .join("");

  const html = `<h2>New ${escapeHtml(formName)} Submission</h2><table style="border-collapse:collapse">${rows}</table>`;

  await transporter.sendMail({
    from: `"Forms Website" <${process.env.SMTP_USER}>`,
    to: process.env.RECEIVER_EMAIL,
    replyTo: data.email,
    subject: `New ${formName} - ${data.fullName || ""}`,
    html: html,
    text: Object.entries(data).map(([k, v]) => `${k}: ${v}`).join("\n"),
  });
}