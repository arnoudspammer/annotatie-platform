import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Annotatieplatform — Gelaagde tekstkritiek",
  description: "Interactief annotatieplatform met meerdere categorieën van tekstkritiek",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="nl">
      <body className="antialiased">{children}</body>
    </html>
  );
}
