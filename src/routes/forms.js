import express from "express";
import rateLimit from "express-rate-limit";
import { validate } from "../utils/validate.js";
import { sendEmail } from "../utils/sendEmail.js";

export const formsRouter = express.Router();

// FIX: Shared rate limit - for Vercel use Upstash in production
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { ok: false, error: "Too many requests, please try again later" },
  standardHeaders: true,
});

// FIX: ALLOWLIST - only these fields will be emailed, nothing else from req.body
const ALLOWED_FIELDS = {
  business: ["fullName", "companyName", "email", "phone", "country", "enquiryType", "productService", "message"],
  contact: ["fullName", "email", "phone", "subject", "message"],
  quote: ["fullName", "companyName", "email", "phone", "country", "productName", "quantity", "unit", "originCountry", "destinationCountry", "shippingTerms", "deliveryDate", "notes"],
};

function pickAllowed(formType, body) {
  const clean = {};
  for (const field of ALLOWED_FIELDS[formType]) {
    if (body[field] !== undefined && body[field] !== null) {
      clean[field] = String(body[field]).slice(0, 2000).trim();
    }
  }
  return clean;
}

function makeHandler(formType, formName) {
  return async (req, res) => {
    try {
      // Honeypot - hidden field 'website', bot fills it
      if (req.body.website) {
        return res.json({ ok: true, message: "Sent successfully" });
      }

      const cleanData = pickAllowed(formType, req.body);
      const error = validate(formType, cleanData);
      if (error) {
        return res.status(400).json({ ok: false, error });
      }

      await sendEmail(formName, cleanData);
      return res.json({ ok: true, message: "Sent successfully" });
    } catch (err) {
  console.error("Form error:", err.message);
  return res.status(500).json({ ok: false, error: "Something went wrong. Please try again later." });
    }
  };
}

formsRouter.post("/business", limiter, makeHandler("business", "Business Enquiry"));
formsRouter.post("/contact", limiter, makeHandler("contact", "Contact Us"));
formsRouter.post("/quote", limiter, makeHandler("quote", "Request for Quote"));