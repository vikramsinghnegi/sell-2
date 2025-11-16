// google drive helper: uses service account json file path from env
const { google } = require("googleapis");

let authClient;

function getDriveClient() {
  if (!authClient) {
    const keyFile = process.env.GOOGLE_CRED_FILE || "./service-account.json";
    authClient = new google.auth.GoogleAuth({
      keyFile,
      scopes: ["https://www.googleapis.com/auth/drive.readonly"],
    });
  }
  const drive = google.drive({ version: "v3", auth: authClient });
  return drive;
}

module.exports = { getDriveClient };
