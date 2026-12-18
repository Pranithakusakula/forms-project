function isValidEmail(e){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e||''); }
function isValidPhone(p){ return /^[+]?[\d\s-]{7,15}$/.test(p||''); }
function validateForm(data, required){
  for(const f of required){
    if(!data[f] || String(data[f]).trim()==='') return `${f} is required`;
  }
  if(data.email && !isValidEmail(data.email)) return "Please enter a valid email";
  if(data.phone && !isValidPhone(data.phone)) return "Please enter a valid phone number";
  for(const [k,v] of Object.entries(data)){
    if(v && String(v).length > 1000) return `${k} is too long`;
  }
  return null;
}
module.exports = { validateForm };