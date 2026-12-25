import nodemailer from "nodemailer";

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendEmail(formName, data, triage) {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT || 587) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

  const triageHtml = triage ? `
    <div style="border:2px solid #333;padding:12px;margin-bottom:16px">
      <h3 style="margin:0 0 8px">AI Triage</h3>
      <p style="margin:4px 0"><b>Category:</b> ${escapeHtml(triage.category)} | <b>Priority:</b> ${escapeHtml(triage.priority)} | <b>Spam likelihood:</b> ${escapeHtml(triage.spam_likelihood)}</p>
      <p style="margin:4px 0"><b>Summary:</b> ${escapeHtml(triage.summary)}</p>
      <p style="margin:4px 0"><b>Suggested reply:</b> ${escapeHtml(triage.suggested_reply)}</p>
    </div>` : "";

  const triageText = triage
    ? `AI TRIAGE\nCategory: ${triage.category} | Priority: ${triage.priority} | Spam: ${triage.spam_likelihood}\nSummary: ${triage.summary}\nSuggested reply: ${triage.suggested_reply}\n\n`
    : "";

  const rows = Object.entries(data)
    .map(([key, value]) => `<tr><td style="padding:8px;border:1px solid #ddd"><b>${escapeHtml(key)}</b></td><td style="padding:8px;border:1px solid #ddd">${escapeHtml(value)}</td></tr>`)
    .join("");

  const html = `<h2>New ${escapeHtml(formName)} Submission</h2>${triageHtml}<table style="border-collapse:collapse">${rows}</table>`;

  await transporter.sendMail({
    from: `"Forms Website" <${process.env.SMTP_USER}>`,
    to: process.env.RECEIVER_EMAIL,
    replyTo: data.email,
    subject: `[${triage ? triage.priority.toUpperCase() : "NEW"}] New ${formName} - ${data.fullName || ""}`,
    html: html,
    text: triageText + Object.entries(data).map(([k, v]) => `${k}: ${v}`).join("\n"),
  });
}

