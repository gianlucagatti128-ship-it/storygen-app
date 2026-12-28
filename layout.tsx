import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StoryGen",
  description: "Gerador de histórias e fanfics com IA",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-[#fafafa] text-neutral-900 antialiased">
        {children}
      </body>
    </html>
  );
}
