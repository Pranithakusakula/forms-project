const nodemailer = require('nodemailer');
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
});
function label(k){ return k.replace(/([A-Z])/g,' $1').replace(/^./,c=>c.toUpperCase()); }
async function sendFormEmail(formType, data){
  const titles = {
    business: `New Business Enquiry - ${data.companyName}`,
    contact: `New Contact Message - ${data.fullName}`,
    quote: `New Quote Request - ${data.companyName}`
  };
  let rows = '';
  for(const [k,v] of Object.entries(data)){
    if(k==='website') continue;
    rows += `<tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold;">${label(k)}</td><td style="padding:8px;border:1px solid #ddd;">${v||'-'}</td></tr>`;
  }
  const html = `<h2 style="color:#007bff;">${titles[formType]}</h2><table style="border-collapse:collapse;width:100%;">${rows}</table>`;
  await transporter.sendMail({
    from: `"Website Forms" <${process.env.SMTP_USER}>`,
    to: process.env.RECEIVER_EMAIL,
    replyTo: data.email,
    subject: titles[formType],
    html
  });
}
module.exports = { sendFormEmail };