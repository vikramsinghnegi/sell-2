const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    // support both MONGO_URI and MONGO_URL env names
    const uri = process.env.MONGO_URI || process.env.MONGO_URL;
    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("MongoDB Connected ✅");
  } catch (error) {
    console.log("MongoDB Error ❌", error);
    process.exit(1);
  }
};

module.exports = connectDB;
