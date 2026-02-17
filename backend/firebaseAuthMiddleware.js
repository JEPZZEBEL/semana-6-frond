const { initAdmin } = require("./firebaseAdmin");

async function requireFirebaseAuth(req, res, next) {
  const auth = req.headers.authorization || "";
  if (!auth.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Token Firebase requerido" });
  }

  const token = auth.replace("Bearer ", "").trim();

  try {
    const admin = initAdmin();
    const decoded = await admin.auth().verifyIdToken(token);
    req.cloudUser = { uid: decoded.uid, email: decoded.email };
    return next();
  } catch (e) {
    return res.status(401).json({ message: "Token Firebase inválido" });
  }
}

module.exports = { requireFirebaseAuth };
