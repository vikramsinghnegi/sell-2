require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// ===== Middlewares =====
app.use(express.json());
// Configure CORS once (allow frontend requests on both 5173 and 5174)
app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:5174"],
    methods: "GET,POST,PUT,DELETE",
    credentials: true,
  })
);

// ===== MongoDB connection =====
mongoose
  .connect(process.env.MONGO_URL, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ DB connected"))
  .catch((err) => console.log("❌ DB Error:", err));

// ===== Startup checks =====
console.log("🔍 Checking environment variables:");
console.log(
  "  - RAZORPAY_KEY_ID:",
  process.env.RAZORPAY_KEY_ID ? "✅ SET" : "❌ MISSING"
);
console.log(
  "  - RAZORPAY_KEY_SECRET:",
  process.env.RAZORPAY_KEY_SECRET ? "✅ SET" : "❌ MISSING"
);
console.log(
  "  - EMAIL_USER:",
  process.env.EMAIL_USER ? "✅ SET" : "❌ MISSING"
);
console.log("  - MONGO_URL:", process.env.MONGO_URL ? "✅ SET" : "❌ MISSING");

// ===== Test Route =====
app.get("/", (req, res) => {
  res.send("Backend is running!");
});

// ===== REAL ROUTES (IMPORTANT) =====
// Make sure these paths match your folders:
const productRoutes = require("./routes/productRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const downloadRoutes = require("./routes/downloadRoutes");

app.use("/api/products", productRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/download", downloadRoutes);

// ===== TEMP FIX ROUTE FOR FRONTEND CHECKOUT =====
// This ensures your CheckoutPopup will work immediately!
app.post("/api/purchase", (req, res) => {
  console.log("Purchase API hit:", req.body);
  return res.json({
    success: true,
    message: "Temporary purchase OK",
    data: req.body,
  });
});

// ===== PORT Setup =====
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on PORT ${PORT}`);
});

// ===== Error handling =====
server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.log(`⚠️ Port ${PORT} is already in use. Change PORT in .env`);
  } else {
    console.log(err);
  }
});
