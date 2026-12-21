export function validate(formType, data) {
  const labels = {
    fullName: "Full Name", email: "Email", phone: "Phone",
    message: "Message", subject: "Subject", productName: "Product Name",
    quantity: "Quantity", deliveryDate: "Delivery Date"
  };
  const nice = (k) => labels[k] || k;

  const required = {
    business: ["fullName", "email", "phone", "message"],
    contact: ["fullName", "email", "subject", "message"],
    quote: ["fullName", "email", "phone", "productName", "quantity"]
  };

  for (const f of required[formType] || []) {
    if (!data[f] || String(data[f]).trim() === "") {
      return `${nice(f)} is required`;
    }
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return "Please enter a valid email address";
  }

  // Stronger phone: 10 digits, optional +91 / + / spaces
  if (!/^(\+91|\+)?[6-9]\d{9}$/.test(String(data.phone).replace(/[\s-]/g, ""))) {
    return "Please enter a valid 10-digit phone number";
  }

  // Dropdown check - business
  if (formType === "business" && data.enquiryType) {
    const allowed = ["General", "Product", "Service", "Partnership", "Other"];
    if (!allowed.includes(data.enquiryType)) return "Please select a valid enquiry type";
  }

  // Dropdown check - quote
  if (formType === "quote" && data.shippingTerms) {
    const allowed = ["EXW", "FOB", "CIF", "DDP", "DAP"];
    if (!allowed.includes(data.shippingTerms)) return "Please select valid shipping terms";
  }
  if (formType === "quote" && data.unit) {
    const allowed = ["KG", "MT", "Pieces", "Boxes", "Liters"];
    if (!allowed.includes(data.unit)) return "Please select a valid unit";
  }

  // Quantity must be number > 0
  if (formType === "quote" && data.quantity) {
    const q = Number(data.quantity);
    if (isNaN(q) || q <= 0) return "Quantity must be a number greater than 0";
  }

  // Delivery date cannot be past
  if (formType === "quote" && data.deliveryDate) {
    const d = new Date(data.deliveryDate);
    const today = new Date(); today.setHours(0,0,0,0);
    if (isNaN(d.getTime())) return "Please enter a valid delivery date";
    if (d < today) return "Delivery date cannot be in the past";
  }

  for (const [k, v] of Object.entries(data)) {
    if (String(v).length > 2000) return `${nice(k)} is too long`;
  }

  return null;
}