import { Router } from "express";
import { db } from "../db.js";
import { requireAuth } from "../middlewares/auth.js";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  await db.read();
  const email = req.user.email;
  res.json(db.data.requests.filter(r => r.ownerEmail === email));
});

router.post("/", requireAuth, async (req, res) => {
  const email = req.user.email;
  const { dni, nombreCliente, origen, destino, tipoViaje, fechaSalida, fechaRegreso, estado } = req.body;

  if (!dni || !nombreCliente || !origen || !destino || !tipoViaje || !fechaSalida || !fechaRegreso) {
    return res.status(400).json({ message: "Faltan campos obligatorios" });
  }

  await db.read();
  db.data.lastId += 1;

  const newReq = {
    id: db.data.lastId,
    dni,
    nombreCliente,
    origen,
    destino,
    tipoViaje,
    fechaSalida,
    fechaRegreso,
    fechaRegistro: new Date().toISOString(),
    estado: estado || "pendiente",
    ownerEmail: email
  };

  db.data.requests.push(newReq);
  await db.write();

  res.status(201).json(newReq);
});

router.delete("/:id", requireAuth, async (req, res) => {
  const email = req.user.email;
  const id = Number(req.params.id);

  await db.read();
  const before = db.data.requests.length;

  db.data.requests = db.data.requests.filter(r => !(r.id === id && r.ownerEmail === email));
  if (db.data.requests.length === before) return res.status(404).json({ message: "No encontrada" });

  await db.write();
  res.json({ message: "Eliminada" });
});

export default router;
