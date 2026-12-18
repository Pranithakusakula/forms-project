# Forms Project - Business, Contact, Quote

## Setup
1. `npm install`
2. Fill `.env` with SMTP_USER, SMTP_PASS (Gmail App Password), RECEIVER_EMAIL
3. `node server.js` - http://localhost:5000

## Forms
- Business: http://localhost:5000/business.html
- Contact: http://localhost:5000/contact.html
- Quote: http://localhost:5000/quote.html

## Features
- Validation: required, email, phone, length
- Security: Honeypot `website`, Rate Limit 10 req / 15 min, Secrets in .env only
- Email: Nodemailer + Gmail SMTP sends formatted HTML email to receiver

## Testing
- Business Valid -> Sent successfully + Email
- Contact Valid -> Sent successfully + Email
- Quote Valid -> Sent successfully + Email
- Invalid / Empty -> Shows error message