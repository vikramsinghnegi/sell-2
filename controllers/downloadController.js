// Compatible CommonJS export
module.exports.sendDriveLink = async function (req, res) {
  try {
    res.json({
      success: true,
      driveLink: req.body.driveLink,
    });
  } catch (err) {
    res.status(500).json({ message: "Error sending link" });
  }
};
