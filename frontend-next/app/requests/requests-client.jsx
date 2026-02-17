"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../lib/api";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default function RequestsClient() {
  const { token, isAuth, logout, email } = useAuth();

  const [loading, setLoading] = useState(true);
  const [list, setList] = useState([]);
  const [err, setErr] = useState("");

  const [dni, setDni] = useState("");
  const [nombreCliente, setNombreCliente] = useState("");
  const [origen, setOrigen] = useState("");
  const [destino, setDestino] = useState("");
  const [tipoViaje, setTipoViaje] = useState("turismo");
  const [fechaSalida, setFechaSalida] = useState("");
  const [fechaRegreso, setFechaRegreso] = useState("");
  const [estado, setEstado] = useState("pendiente");

  const canSubmit = useMemo(() => {
    if (!dni || !nombreCliente || !origen || !destino || !tipoViaje || !fechaSalida || !fechaRegreso) return false;
    if (!/^\d{7,10}$/.test(dni)) return false;
    if (new Date(fechaSalida) >= new Date(fechaRegreso)) return false;
    return true;
  }, [dni, nombreCliente, origen, destino, tipoViaje, fechaSalida, fechaRegreso]);

  async function load() {
    setErr("");
    setLoading(true);
    try {
      await sleep(3000); // ✅ espera 3s (pauta)
      const data = await apiFetch("/api/requests", { token });
      setList(data);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token) load();
    // eslint-disable-next-line
  }, [token]);

  async function createRequest(e) {
    e.preventDefault();
    setErr("");

    if (!canSubmit) {
      setErr("Validación: campos obligatorios, DNI 7-10 dígitos, y salida debe ser antes que regreso.");
      return;
    }

    try {
      const body = { dni, nombreCliente, origen, destino, tipoViaje, fechaSalida, fechaRegreso, estado };
      const created = await apiFetch("/api/requests", { token, method: "POST", body });
      setList((prev) => [created, ...prev]);

      setDni("");
      setNombreCliente("");
      setOrigen("");
      setDestino("");
      setTipoViaje("turismo");
      setFechaSalida("");
      setFechaRegreso("");
      setEstado("pendiente");
    } catch (e) {
      setErr(e.message);
    }
  }

  async function removeRequest(id) {
    setErr("");
    try {
      await apiFetch(`/api/requests/${id}`, { token, method: "DELETE" });
      setList((prev) => prev.filter((x) => x.id !== id));
    } catch (e) {
      setErr(e.message);
    }
  }

  if (!isAuth) {
    return (
      <div style={{ marginTop: 20 }}>
        <p style={{ color: "crimson" }}>Debes iniciar sesión.</p>
        <a href="/login">Ir a Login</a>
      </div>
    );
  }

  return (
    <div style={{ marginTop: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <p>Sesión: <b>{email}</b></p>
        <button onClick={logout}>Cerrar sesión</button>
      </div>

      <h2>Crear solicitud</h2>
      <form onSubmit={createRequest} style={{ display: "grid", gap: 8, gridTemplateColumns: "1fr 1fr" }}>
        <div>
          <label>DNI</label>
          <input value={dni} onChange={(e) => setDni(e.target.value)} />
        </div>
        <div>
          <label>Nombre Cliente</label>
          <input value={nombreCliente} onChange={(e) => setNombreCliente(e.target.value)} />
        </div>
        <div>
          <label>Origen</label>
          <input value={origen} onChange={(e) => setOrigen(e.target.value)} />
        </div>
        <div>
          <label>Destino</label>
          <input value={destino} onChange={(e) => setDestino(e.target.value)} />
        </div>
        <div>
          <label>Tipo</label>
          <select value={tipoViaje} onChange={(e) => setTipoViaje(e.target.value)}>
            <option value="negocios">Negocios</option>
            <option value="turismo">Turismo</option>
            <option value="otros">Otros</option>
          </select>
        </div>
        <div>
          <label>Estado</label>
          <select value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="pendiente">Pendiente</option>
            <option value="en_proceso">En proceso</option>
            <option value="finalizada">Finalizada</option>
          </select>
        </div>
        <div>
          <label>Fecha Salida</label>
          <input type="datetime-local" value={fechaSalida} onChange={(e) => setFechaSalida(e.target.value)} />
        </div>
        <div>
          <label>Fecha Regreso</label>
          <input type="datetime-local" value={fechaRegreso} onChange={(e) => setFechaRegreso(e.target.value)} />
        </div>

        <button type="submit" disabled={!canSubmit} style={{ gridColumn: "1 / -1" }}>
          Guardar
        </button>
      </form>

      {err && <p style={{ color: "crimson" }}>{err}</p>}

      <h2 style={{ marginTop: 20 }}>Listado</h2>

      {loading ? (
        <div style={{ display: "grid", gap: 12 }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} style={{ height: 80, borderRadius: 8, background: "#eee" }} />
          ))}
        </div>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {list.length === 0 && <p>No hay solicitudes.</p>}
          {list.map((r) => (
            <div key={r.id} style={{ border: "1px solid #ddd", padding: 12, borderRadius: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <b>ID #{r.id}</b>
                <button onClick={() => removeRequest(r.id)}>Eliminar</button>
              </div>
              <p><b>Cliente:</b> {r.nombreCliente} (DNI {r.dni})</p>
              <p><b>Ruta:</b> {r.origen} → {r.destino}</p>
              <p><b>Tipo:</b> {r.tipoViaje} | <b>Estado:</b> {r.estado}</p>
              <small>Registro: {r.fechaRegistro}</small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
