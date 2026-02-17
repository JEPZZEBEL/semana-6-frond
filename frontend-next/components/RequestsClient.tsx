"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../lib/firebaseClient";
import RequestTable, { TravelRequest } from "./RequestTable";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3001";

export default function RequestsClient() {
  const [requests, setRequests] = useState<TravelRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [agent, setAgent] = useState(false);

  async function load() {
    setMsg("");
    setLoading(true);
    try {
      const user = auth.currentUser;
      if (!user) {
        setMsg("Debes iniciar sesión con Google.");
        setRequests([]);
        setAgent(false);
        return;
      }

      const token = await user.getIdToken();
      const res = await fetch(`${API_BASE}/requests`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Error cargando solicitudes");

      setRequests(data.requests || []);
      setAgent(Boolean(data.agent));
    } catch (e: any) {
      setMsg(e.message || "Error desconocido");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, () => load());
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleDelete(id: number) {
    setMsg("");
    setLoading(true);
    try {
      const user = auth.currentUser;
      if (!user) throw new Error("Debes iniciar sesión");

      const token = await user.getIdToken();
      const res = await fetch(`${API_BASE}/requests/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "No se pudo eliminar");
      await load();
    } catch (e: any) {
      setMsg(e.message || "Error eliminando");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section>
      <button onClick={load} disabled={loading}>
        {loading ? "Cargando..." : "Recargar"}
      </button>

      {msg && <p style={{ color: "crimson" }}>{msg}</p>}

      {/* Skeleton local mientras espera */}
      {loading && (
        <div style={{ display: "grid", gap: 10, marginTop: 16 }}>
          <div style={{ height: 20, background: "#eee", borderRadius: 6 }} />
          <div style={{ height: 20, background: "#eee", borderRadius: 6 }} />
          <div style={{ height: 20, background: "#eee", borderRadius: 6 }} />
        </div>
      )}

      {!loading && (
        <RequestTable requests={requests} agent={agent} onDelete={handleDelete} />
      )}
    </section>
  );
}
