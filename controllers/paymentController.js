const Razorpay = require("razorpay");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

// Helper: Lazy Razorpay factory
function getRazorpayInstance() {
  const RZP_KEY = process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY;
  const RZP_SECRET =
    process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_SECRET;

  if (!RZP_KEY || !RZP_SECRET) {
    throw new Error("Razorpay keys are not set in environment variables.");
  }
  return new Razorpay({ key_id: RZP_KEY, key_secret: RZP_SECRET });
}

// Helper: Get nodemailer transporter
function getTransporter() {
  const EMAIL_USER = process.env.EMAIL_USER || process.env.MAIL_ID;
  const EMAIL_PASS = process.env.EMAIL_PASS || process.env.MAIL_PASS;

  if (!EMAIL_USER || !EMAIL_PASS) {
    console.warn("Email credentials missing — email sending will fail.");
    return null;
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: { user: EMAIL_USER, pass: EMAIL_PASS },
  });
}

// Helper: Send email with download link
async function sendEmail(to, pdfFile) {
  try {
    const transporter = getTransporter();
    if (!transporter) {
      console.warn("Transporter not configured — skipping email send.");
      return false;
    }

    const BASE_URL =
      process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`;
    const downloadLink = `${BASE_URL.replace(
      /\/$/,
      ""
    )}/api/download/${encodeURIComponent(pdfFile)}`;

    const mailOptions = {
      from: `"PDF Store" <${process.env.EMAIL_USER || process.env.MAIL_ID}>`,
      to,
      subject: "🎉 Your PDF is Ready - Download Link",
      html: `
        <div style="font-family:Arial, sans-serif; line-height:1.4; color:#111;">
          <h2 style="color:#6b46c1;">🎉 Payment Successful!</h2>
          <p>Thanks for your purchase! Your PDF is ready to download:</p>
          <p>
            <a href="${downloadLink}" target="_blank" style="display:inline-block;padding:12px 18px;background:#6b46c1;color:#fff;border-radius:8px;text-decoration:none;font-weight:bold;">
              📥 Download PDF
            </a>
          </p>
          <p style="font-size:12px;color:#666;">If the button doesn't work, copy & paste:</p>
          <p style="font-size:12px;color:#666; word-break: break-all;">${downloadLink}</p>
          <p style="font-size:11px;color:#999; margin-top:20px;">Thank you for supporting us! 🙏</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`📩 Email sent to ${to}`);
    return true;
  } catch (err) {
    console.error("❌ Email error:", err);
    return false;
  }
}

// CREATE ORDER
exports.createOrder = async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid amount" });
    }

    const razorpay = getRazorpayInstance();

    const options = {
      amount: Math.round(Number(amount) * 100), // paise
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
      payment_capture: 1,
    };

    const order = await razorpay.orders.create(options);
    console.log("✅ Order created:", order.id || "MISSING ID!");
    console.log("Full order response:", JSON.stringify(order, null, 2));

    if (!order || !order.id) {
      console.error("❌ Order object invalid or missing id:", order);
      return res.status(500).json({
        success: false,
        message: "Order creation failed — invalid response from Razorpay",
      });
    }

    return res.status(200).json({ success: true, order });
  } catch (err) {
    console.error("❌ Order Error:", err.message || err);
    if (err.message && err.message.includes("Razorpay keys")) {
      return res.status(500).json({
        success: false,
        message: "Razorpay not configured on server. Check env keys.",
      });
    }
    return res
      .status(500)
      .json({ success: false, message: "Order creation failed" });
  }
};

// VERIFY PAYMENT + SEND EMAIL WITH DOWNLOAD LINK
exports.verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      email,
      pdfFile,
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Missing razorpay verification fields",
      });
    }

    if (!email || !pdfFile) {
      return res.status(400).json({
        success: false,
        message: "Missing email or pdfFile",
      });
    }

    const RZP_SECRET =
      process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_SECRET;
    if (!RZP_SECRET) {
      console.error("Razorpay secret missing from env.");
      return res.status(500).json({
        success: false,
        message: "Server misconfigured (missing Razorpay secret)",
      });
    }

    // Verify signature
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", RZP_SECRET)
      .update(body.toString())
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      console.warn("Signature mismatch");
      return res
        .status(400)
        .json({ success: false, message: "Invalid signature" });
    }

    // Signature valid — send email with download link
    const emailSent = await sendEmail(email, pdfFile);

    if (!emailSent) {
      return res.status(200).json({
        success: true,
        message: "Payment verified but email sending failed. Contact support.",
        emailSent: false,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Payment verified & download link sent via email",
      emailSent: true,
    });
  } catch (err) {
    console.error("❌ Verify Error:", err);
    return res
      .status(500)
      .json({ success: false, message: "Verification error" });
  }
};
