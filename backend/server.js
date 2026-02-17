const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
require("dotenv").config();

const admin = require("firebase-admin");

const app = express();
const PORT = process.env.PORT || 3001;

// ===== middleware base =====
app.use(express.json());
app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:5173"],
    credentials: true,
  })
);
app.use(helmet());
app.use(morgan("dev"));

// ===== Firebase Admin init =====
function getFirebasePrivateKey() {
  const key = process.env.FIREBASE_PRIVATE_KEY;
  if (!key) throw new Error("Falta FIREBASE_PRIVATE_KEY en backend/.env");
  return key.replace(/\\n/g, "\n");
}

function initFirebaseAdmin() {
  if (!admin.apps.length) {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = getFirebasePrivateKey();

    if (!projectId) throw new Error("Falta FIREBASE_PROJECT_ID en backend/.env");
    if (!clientEmail) throw new Error("Falta FIREBASE_CLIENT_EMAIL en backend/.env");

    admin.initializeApp({
      credential: admin.credential.cert({ projectId, clientEmail, privateKey }),
    });
  }
}

function db() {
  initFirebaseAdmin();
  return admin.firestore();
}

// ===== roles =====
function isAgent(email) {
  const agents = (process.env.AGENT_EMAILS || "")
    .split(",")
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean);

  return agents.includes(String(email || "").toLowerCase());
}

// ===== auth middleware (Google token desde frontend) =====
async function requireFirebaseAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Token requerido" });
  }

  const token = authHeader.replace("Bearer ", "").trim();

  try {
    initFirebaseAdmin();
    const decoded = await admin.auth().verifyIdToken(token);
    req.user = { uid: decoded.uid, email: decoded.email };
    return next();
  } catch (e) {
    return res.status(401).json({ message: "Token inválido", error: String(e) });
  }
}

// ===== validación de solicitud =====
function validateRequestBody(body) {
  const required = [
    "clientDni",
    "clientName",
    "origin",
    "destination",
    "tripType",
    "passengerName",
    "departureAt",
    "returnAt",
    "status",
  ];

  for (const k of required) {
    if (!body?.[k] || String(body[k]).trim() === "") return `Campo requerido: ${k}`;
  }

  if (!["negocios", "turismo", "otros"].includes(body.tripType)) return "tripType inválido";
  if (!["pendiente", "en_proceso", "finalizada"].includes(body.status)) return "status inválido";

  const dep = new Date(body.departureAt);
  const ret = new Date(body.returnAt);
  if (Number.isNaN(dep.getTime()) || Number.isNaN(ret.getTime())) return "Fechas inválidas";
  if (ret < dep) return "returnAt no puede ser menor que departureAt";

  return null;
}

// ===== Firestore helpers =====
const REQUESTS_COL = "travelRequests";
const COUNTERS_COL = "counters";
const COUNTER_DOC = "travelRequests";
const START_ID = Number(process.env.REQUEST_ID_START || "1118");

async function createRequest(ownerEmail, body) {
  const firestore = db();
  const counterRef = firestore.collection(COUNTERS_COL).doc(COUNTER_DOC);

  const newId = await firestore.runTransaction(async (tx) => {
    const snap = await tx.get(counterRef);

    let lastId = START_ID - 1;
    if (snap.exists) {
      const v = snap.data()?.lastId;
      if (typeof v === "number") lastId = v;
    }

    const id = lastId + 1;
    tx.set(counterRef, { lastId: id }, { merge: true });

    const now = new Date().toISOString();
    tx.set(firestore.collection(REQUESTS_COL).doc(String(id)), {
      id,
      ownerEmail,
      registeredAt: now,
      ...body,
    });

    return id;
  });

  return newId;
}

// ===== routes =====
app.get("/health", (req, res) => {
  res.json({ ok: true, message: "Backend OK" });
});

// Listar solicitudes (delay 3s para skeleton)
app.get("/requests", requireFirebaseAuth, async (req, res) => {
  try {
    await new Promise((r) => setTimeout(r, 3000));

    const firestore = db();
    const email = req.user.email;
    const agent = isAgent(email);

    let q = firestore.collection(REQUESTS_COL);
    if (!agent) q = q.where("ownerEmail", "==", email);

    const snap = await q.get();
    const requests = snap.docs.map((d) => d.data()).sort((a, b) => a.id - b.id);

    res.json({ email, agent, requests });
  } catch (e) {
    res.status(500).json({ message: "Error listando", error: String(e) });
  }
});

// Crear solicitud
app.post("/requests", requireFirebaseAuth, async (req, res) => {
  try {
    const err = validateRequestBody(req.body || {});
    if (err) return res.status(400).json({ message: err });

    const id = await createRequest(req.user.email, req.body);
    res.status(201).json({ ok: true, id });
  } catch (e) {
    res.status(500).json({ message: "Error creando", error: String(e) });
  }
});

// Eliminar (solo agentes)
app.delete("/requests/:id", requireFirebaseAuth, async (req, res) => {
  try {
    const email = req.user.email;
    if (!isAgent(email)) return res.status(403).json({ message: "Solo agentes pueden eliminar" });

    const firestore = db();
    await firestore.collection(REQUESTS_COL).doc(String(req.params.id)).delete();
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ message: "Error eliminando", error: String(e) });
  }
});

app.listen(PORT, () => console.log(`✅ Backend corriendo: http://localhost:${PORT}`));
