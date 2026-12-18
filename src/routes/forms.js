const express = require('express');
const router = express.Router();
const { validateForm } = require('../utils/validate');
const { sendFormEmail } = require('../utils/sendEmail');
async function handleForm(req, res, type, required){
  try{
    const data = req.body;
    if(data.website) return res.json({success:true,message:"Sent successfully!"});
    const err = validateForm(data, required);
    if(err) return res.status(400).json({success:false,message:err});
    await sendFormEmail(type, data);
    res.json({success:true,message:"Sent successfully!"});
  }catch(e){ console.log(type.toUpperCase()+" ERROR:",e); res.status(500).json({success:false,message:"Server error. Check terminal."}); }
}
router.post('/business', (req,res)=> handleForm(req,res,'business',
  ['fullName','companyName','email','phone','country','enquiryType','productService','message']));
router.post('/contact', (req,res)=> handleForm(req,res,'contact',
  ['fullName','email','phone','subject','message']));
router.post('/quote', (req,res)=> handleForm(req,res,'quote',
  ['fullName','companyName','email','phone','country','productName','quantity','unit','originCountry','destinationCountry','shippingTerms','deliveryDate']));
module.exports = router;