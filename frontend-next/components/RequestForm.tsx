"use client";

import { useMemo, useState } from "react";
import { auth } from "../lib/firebaseClient";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3001";

function validate(form: any) {
  const errors: Record<string, string> = {};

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
    if (!form[k] || String(form[k]).trim() === "") errors[k] = "Obligatorio";
  }

  if (form.clientDni && !/^[0-9kK\-\.]+$/.test(form.clientDni))
    errors.clientDni = "Formato DNI inválido";

  if (form.departureAt && form.returnAt) {
    const d1 = new Date(form.departureAt);
    const d2 = new Date(form.returnAt);
    if (d2 < d1) errors.returnAt = "Regreso no puede ser antes que salida";
  }

  return errors;
}

export default function RequestForm() {
  const [form, setForm] = useState({
    clientDni: "",
    clientName: "",
    origin: "",
    destination: "",
    tripType: "turismo",
    passengerName: "",
    departureAt: "",
    returnAt: "",
    status: "pendiente",
  });

  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  const errors = useMemo(() => validate(form), [form]);
  const hasErrors = Object.keys(errors).length > 0;

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit() {
    setMsg("");
    const user = auth.currentUser;
    if (!user) {
      setMsg("Debes iniciar sesión con Google.");
      return;
    }

    if (hasErrors) {
      setMsg("Corrige los errores antes de guardar.");
      return;
    }

    setSaving(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch(`${API_BASE}/requests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Error guardando");

      setMsg(`✅ Solicitud creada con ID ${data.id}`);
    } catch (e: any) {
      setMsg(e.message || "Error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: 10, maxWidth: 520 }}>
      <label>
        DNI Cliente
        <input value={form.clientDni} onChange={(e) => set("clientDni", e.target.value)} />
        {errors.clientDni && <small style={{ color: "crimson" }}>{errors.clientDni}</small>}
      </label>

      <label>
        Nombre Cliente
        <input value={form.clientName} onChange={(e) => set("clientName", e.target.value)} />
        {errors.clientName && <small style={{ color: "crimson" }}>{errors.clientName}</small>}
      </label>

      <label>
        Origen
        <input value={form.origin} onChange={(e) => set("origin", e.target.value)} />
        {errors.origin && <small style={{ color: "crimson" }}>{errors.origin}</small>}
      </label>

      <label>
        Destino
        <input value={form.destination} onChange={(e) => set("destination", e.target.value)} />
        {errors.destination && <small style={{ color: "crimson" }}>{errors.destination}</small>}
      </label>

      <label>
        Tipo de viaje
        <select value={form.tripType} onChange={(e) => set("tripType", e.target.value)}>
          <option value="negocios">Negocios</option>
          <option value="turismo">Turismo</option>
          <option value="otros">Otros</option>
        </select>
      </label>

      <label>
        Pasajero (búsqueda / nombre)
        <input value={form.passengerName} onChange={(e) => set("passengerName", e.target.value)} />
        {errors.passengerName && <small style={{ color: "crimson" }}>{errors.passengerName}</small>}
      </label>

      <label>
        Fecha/hora salida
        <input type="datetime-local" value={form.departureAt} onChange={(e) => set("departureAt", e.target.value)} />
        {errors.departureAt && <small style={{ color: "crimson" }}>{errors.departureAt}</small>}
      </label>

      <label>
        Fecha/hora regreso
        <input type="datetime-local" value={form.returnAt} onChange={(e) => set("returnAt", e.target.value)} />
        {errors.returnAt && <small style={{ color: "crimson" }}>{errors.returnAt}</small>}
      </label>

      <fieldset>
        <legend>Estado</legend>
        <label>
          <input type="radio" checked={form.status === "pendiente"} onChange={() => set("status", "pendiente")} />
          Pendiente
        </label>
        <label style={{ marginLeft: 10 }}>
          <input type="radio" checked={form.status === "en_proceso"} onChange={() => set("status", "en_proceso")} />
          En proceso
        </label>
        <label style={{ marginLeft: 10 }}>
          <input type="radio" checked={form.status === "finalizada"} onChange={() => set("status", "finalizada")} />
          Finalizada
        </label>
      </fieldset>

      <button disabled={saving || hasErrors} onClick={submit}>
        {saving ? "Guardando..." : "Guardar solicitud"}
      </button>

      {msg && <p>{msg}</p>}
    </div>
  );
}
