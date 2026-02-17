import AuthGoogle from "../../components/AuthGoogle";
import RequestForm from "../../components/RequestForm";

export default function NewRequestPage() {
  return (
    <main style={{ padding: 20 }}>
      <h1>Nueva solicitud</h1>
      <AuthGoogle />
      <hr style={{ margin: "16px 0" }} />
      <RequestForm />
    </main>
  );
}
