import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fitness App",
  description: "Gerenciamento de alunos, personais e treinos",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              borderRadius: "12px",
              boxShadow: "0 20px 45px rgba(15, 23, 42, 0.12)",
            },
          }}
        />
      </body>
    </html>
  );
}
