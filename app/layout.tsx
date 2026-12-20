import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Deckly | Flashcards",
  description: "Turn study notes into focused review sessions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
