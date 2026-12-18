const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
require('dotenv').config();
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  handler: (req, res) => {
    res.status(429).json({ success: false, message: "Too many requests, try again later." });
  }
});
app.use('/api/forms', limiter);
const formRoutes = require('./src/routes/forms');
app.get('/', (req, res) => res.json({ message: "Forms API is running" }));
app.use('/api/forms', formRoutes);
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));