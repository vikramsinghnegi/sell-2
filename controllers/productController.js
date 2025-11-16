// simple controller to send product data
// if using MongoDB + Product model, uncomment mongoose usage

// const Product = require('../models/Product');

// for initial demo we can use hardcoded products
const demoProducts = [
  {
    id: "js-101",
    title: "JavaScript Notes",
    description: "Full JS notes",
    price: 49,
    driveFileId: "YOUR_DRIVE_FILE_ID_1",
  },
  {
    id: "html-101",
    title: "HTML Notes",
    description: "HTML notes",
    price: 29,
    driveFileId: "YOUR_DRIVE_FILE_ID_2",
  },
  {
    id: "react-101",
    title: "React Notes",
    description: "React notes",
    price: 69,
    driveFileId: "YOUR_DRIVE_FILE_ID_3",
  },
];

exports.listProducts = async (req, res) => {
  // If you want DB:
  // const products = await Product.find({});
  // res.json(products);

  res.json(demoProducts);
};

exports.getProduct = async (req, res) => {
  const id = req.params.id;
  // DB: const product = await Product.findOne({ id });
  const product = demoProducts.find((p) => p.id === id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  res.json(product);
};
