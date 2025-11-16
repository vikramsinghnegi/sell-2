// const express = require("express");
// const router = express.Router();

// router.get("/", (req, res) => {
//   res.json({ message: "Products working" });
// });

// module.exports = router;


const express = require("express");
const router = express.Router();

// GET all products
router.get("/", (req, res) => {
  const products = [
    {
      id: 1,
      name: "Frontend Kit",
      price: 299,
      offer: "Limited Offer",
    },
    {
      id: 2,
      name: "Fullstack Kit",
      price: 499,
      offer: "75% OFF Today",
    },
  ];

  res.json({
    success: true,
    message: "Products fetched successfully",
    products,
  });
});

module.exports = router;
