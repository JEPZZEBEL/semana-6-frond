const admin = require("firebase-admin");

function getPrivateKey() {
  const key = process.env.FIREBASE_PRIVATE_KEY;
  if (!key) throw new Error("Falta FIREBASE_PRIVATE_KEY en backend/.env");
  return key.replace(/\\n/g, "\n");
}

function initAdmin() {
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: getPrivateKey(),
      }),
    });
  }
  return admin;
}

function getDb() {
  const a = initAdmin();
  return a.firestore();
}

module.exports = { initAdmin, getDb };
