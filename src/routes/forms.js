import express from "express";
import { schemas } from "../schemas/forms.js";
import { sendEmail } from "../utils/sendEmail.js";
import { triageLead } from "../utils/triage.js";
import { checkRateLimit } from "../utils/ratelimit.js";
import { saveLeadToDB, updateLeadStatus, saveLeadTriage } from "../utils/db.js";

export const formsRouter = express.Router();

const ALLOWED_FIELDS = {
  business: ["fullName", "companyName", "email", "phone", "country", "enquiryType", "productService", "message"],
  contact: ["fullName", "email", "phone", "subject", "message"],
  quote: ["fullName", "companyName", "email", "phone", "country", "productName", "quantity", "unit", "originCountry", "destinationCountry", "shippingTerms", "deliveryDate", "additionalNotes", "message"],
};

function pickAllowed(formType, body) {
  const allowed = ALLOWED_FIELDS[formType];
  const out = {};
  for (const key of allowed) {
    if (body[key] !== undefined) out[key] = body[key];
  }
  return out;
}

formsRouter.post("/:formType", async (req, res) => {
  const { formType } = req.params;
  const schema = schemas[formType];
  if (!schema) return res.status(404).json({ success: false, message: "Form not found" });
  if (req.body.company || req.body.website) return res.json({ success: true, message: "Submitted successfully" });
  const ip = req.ip || "unknown";
  const allowed = await checkRateLimit(ip);
  if (!allowed) return res.status(429).json({ success: false, message: "Too many requests. Try again in a minute." });
  const cleanData = pickAllowed(formType, req.body);
  const result = schema.safeParse(cleanData);
  if (!result.success) {
    const errors = result.error.issues.map((e) => e.message);
    return res.status(400).json({ success: false, errors });
  }
  let leadId = null;
  try { leadId = await saveLeadToDB(formType, result.data); } catch (dbErr) { console.error("DB save failed:", dbErr.message); }
  try {
    const triage = await triageLead(formType, result.data);
    if (leadId) {
      try { await saveLeadTriage(leadId, triage); } catch (triageErr) { console.error("Triage save failed:", triageErr.message); }
    }
    // Spam protection: save lead, but don't send email notification
    const isSpam = triage && (triage.category === "spam" || Number(triage.spam_likelihood) >= 0.8);
    if (isSpam) {
      if (leadId) await updateLeadStatus(leadId, "spam");
      console.log(`Lead ${leadId} marked spam, email skipped`);
      return res.json({ success: true, message: "Submitted successfully" });
    }
    await sendEmail(formType, result.data, triage);
    if (leadId) await updateLeadStatus(leadId, "emailed");
    return res.json({ success: true, message: "Submitted successfully" });
  } catch (err) {
    console.error(err);
    if (leadId) await updateLeadStatus(leadId, "failed");
    return res.status(500).json({ success: false, message: "Something went wrong. Please try again later." });
  }
});