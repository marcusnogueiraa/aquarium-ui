import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Aquarium Monitor",
  description: "Monitoramento do aquário (temperatura, pH, salinidade)",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-dvh bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
