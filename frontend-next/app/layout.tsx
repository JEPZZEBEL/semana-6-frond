import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Agencia de Viajes",
  description: "SSR Next + Firebase + Firestore",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
