export function validate(formType, data) {
  const required = {
    business: ["fullName", "email", "phone", "message"],
    contact: ["fullName", "email", "subject", "message"],
    quote: ["fullName", "email", "phone", "productName", "quantity"]
  };

  const fields = required[formType];
  if (!fields) return "Invalid form type";

  for (const f of fields) {
    if (!data[f] || String(data[f]).trim() === "") {
      return `${f} is required`;
    }
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return "Please enter a valid email";
  }

  if (!/^[0-9+\- ]{7,15}$/.test(String(data.phone).trim())) {
    return "Please enter a valid phone number";
  }

  for (const [k, v] of Object.entries(data)) {
    if (String(v).length > 2000) return `${k} is too long`;
  }

  return null; // no error
}