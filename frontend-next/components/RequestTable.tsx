"use client";

export type TravelRequest = {
  id: number;
  ownerEmail: string;
  clientDni: string;
  clientName: string;
  origin: string;
  destination: string;
  tripType: "negocios" | "turismo" | "otros";
  passengerName: string;
  departureAt: string;
  returnAt: string;
  registeredAt: string;
  status: "pendiente" | "en_proceso" | "finalizada";
};

export default function RequestTable({
  requests,
  agent,
  onDelete,
}: {
  requests: TravelRequest[];
  agent: boolean;
  onDelete: (id: number) => void;
}) {
  if (!requests.length) return <p>No hay solicitudes.</p>;

  return (
    <table border={1} cellPadding={8} style={{ marginTop: 16, width: "100%" }}>
      <thead>
        <tr>
          <th>ID</th>
          <th>DNI</th>
          <th>Cliente</th>
          <th>Origen</th>
          <th>Destino</th>
          <th>Tipo</th>
          <th>Pasajero</th>
          <th>Salida</th>
          <th>Regreso</th>
          <th>Registro</th>
          <th>Estado</th>
          {agent && <th>Eliminar</th>}
        </tr>
      </thead>
      <tbody>
        {requests.map((r) => (
          <tr key={r.id}>
            <td>{r.id}</td>
            <td>{r.clientDni}</td>
            <td>{r.clientName}</td>
            <td>{r.origin}</td>
            <td>{r.destination}</td>
            <td>{r.tripType}</td>
            <td>{r.passengerName}</td>
            <td>{new Date(r.departureAt).toLocaleString()}</td>
            <td>{new Date(r.returnAt).toLocaleString()}</td>
            <td>{new Date(r.registeredAt).toLocaleString()}</td>
            <td>{r.status}</td>
            {agent && (
              <td>
                <button onClick={() => onDelete(r.id)}>Eliminar</button>
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
