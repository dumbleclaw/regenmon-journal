import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Regenmon Journal — Memory Grimoire",
  description: "Mint memories from the Primordial Network. A cypherpunk memory journal.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
