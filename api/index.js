const express = require("express");
const app = express();

app.use(express.json());

// example route
app.get("/hello", (req, res) => {
  res.json({ message: "Backend working on Vercel!" });
});

// export, NOT app.listen()
module.exports = app;
