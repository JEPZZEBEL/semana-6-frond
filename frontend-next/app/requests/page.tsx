import AuthGoogle from "../../components/AuthGoogle";
import RequestsClient from "../../components/RequestsClient";

export default function RequestsPage() {
  return (
    <main style={{ padding: 20 }}>
      <h1>Solicitudes</h1>
      <AuthGoogle />
      <hr style={{ margin: "16px 0" }} />
      <RequestsClient />
    </main>
  );
}
