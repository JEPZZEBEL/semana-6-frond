const { getDb } = require("./firebaseAdmin");

const REQUESTS_COL = "travelRequests";
const COUNTERS_COL = "counters";
const COUNTER_DOC = "travelRequests";

function startId() {
  return Number(process.env.REQUEST_ID_START || "1118");
}

function isAgent(email) {
  const agents = (process.env.AGENT_EMAILS || "")
    .split(",")
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean);

  return agents.includes(String(email || "").toLowerCase());
}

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

async function createRequest({ ownerEmail, body }) {
  const db = getDb();
  const counterRef = db.collection(COUNTERS_COL).doc(COUNTER_DOC);

  const newId = await db.runTransaction(async (tx) => {
    const snap = await tx.get(counterRef);
    let lastId = startId() - 1;

    if (snap.exists) {
      const v = snap.data()?.lastId;
      if (typeof v === "number") lastId = v;
    }

    const id = lastId + 1;
    tx.set(counterRef, { lastId: id }, { merge: true });

    const now = new Date().toISOString();

    const docRef = db.collection(REQUESTS_COL).doc(String(id));
    tx.set(docRef, {
      id,
      ownerEmail,
      registeredAt: now,
      ...body,
    });

    return id;
  });

  return newId;
}

async function listRequests({ email, status }) {
  const db = getDb();
  const agent = isAgent(email);

  await new Promise((r) => setTimeout(r, 3000)); // espera 3s

  let q = db.collection(REQUESTS_COL);
  if (!agent) q = q.where("ownerEmail", "==", email);
  if (status) q = q.where("status", "==", status);

  const snap = await q.get();
  const items = snap.docs.map((d) => d.data());
  items.sort((a, b) => Number(a.id) - Number(b.id));

  return { agent, email, requests: items };
}

async function deleteRequest({ email, id }) {
  const db = getDb();
  if (!isAgent(email)) {
    const err = new Error("Solo agentes pueden eliminar");
    err.status = 403;
    throw err;
  }
  await db.collection(REQUESTS_COL).doc(String(id)).delete();
  return true;
}

module.exports = { isAgent, validateRequestBody, createRequest, listRequests, deleteRequest };
