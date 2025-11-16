// const express = require("express");
// const router = express.Router();

// router.get("/:productId", (req, res) => {
//   res.json({ message: "Download working" });
// });

// module.exports = router;

const express = require("express");
const router = express.Router();
const path = require("path");
const fs = require("fs");
const downloadController = require("../controllers/downloadController");

// SEND SECURE PDF FILE
router.get("/:fileName", (req, res) => {
  try {
    // sanitize filename to avoid path traversal
    const raw = req.params.fileName || "";
    const fileName = path.basename(raw);

    const pdfsDir = path.join(__dirname, "..", "pdfs");
    const filePath = path.join(pdfsDir, fileName);

    // check existence
    if (!fs.existsSync(filePath)) {
      console.log("Download requested for missing file:", filePath);
      return res.status(404).json({ message: "File not found" });
    }

    return res.download(filePath, fileName, (err) => {
      if (err) {
        console.error("Download error:", err);
        if (!res.headersSent) {
          res.status(500).json({ message: "Download failed" });
        }
      }
    });
  } catch (err) {
    console.log("Download Error:", err);
    return res.status(500).json({ message: "Download failed" });
  }
});

module.exports = router;

// Route to return a Drive link (uses controller)
router.post("/drive-link", downloadController.sendDriveLink);
