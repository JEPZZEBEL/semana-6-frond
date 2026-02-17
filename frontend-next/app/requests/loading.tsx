export default function Loading() {
  return (
    <main style={{ padding: 20 }}>
      <h2>Cargando solicitudes...</h2>
      <div style={{ display: "grid", gap: 10, marginTop: 16 }}>
        <div style={{ height: 20, background: "#eee", borderRadius: 6 }} />
        <div style={{ height: 20, background: "#eee", borderRadius: 6 }} />
        <div style={{ height: 20, background: "#eee", borderRadius: 6 }} />
        <div style={{ height: 20, background: "#eee", borderRadius: 6 }} />
      </div>
    </main>
  );
}
