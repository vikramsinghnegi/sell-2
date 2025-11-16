#!/usr/bin/env node
// backend/test-env.js
// Quick diagnostic to check if env vars are set and Razorpay can be initialized

require("dotenv").config();

console.log("\n=== Environment Check ===\n");

const checks = {
  PORT: process.env.PORT,
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID,
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET,
  EMAIL_USER: process.env.EMAIL_USER,
  EMAIL_PASS: process.env.EMAIL_PASS ? "***" : "MISSING",
  MONGO_URL: process.env.MONGO_URL ? "SET" : "MISSING",
};

for (const [key, value] of Object.entries(checks)) {
  const status = value ? "✅" : "❌";
  console.log(
    `${status} ${key}: ${value ? value.substring(0, 20) + "..." : "MISSING"}`
  );
}

console.log("\n=== Razorpay Init Test ===\n");
try {
  const Razorpay = require("razorpay");
  const rzp = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
  console.log("✅ Razorpay instance created successfully");
} catch (err) {
  console.log("❌ Razorpay init failed:", err.message);
}

console.log("\n=== All checks complete ===\n");
