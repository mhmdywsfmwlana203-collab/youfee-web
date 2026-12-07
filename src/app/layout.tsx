import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Youfee — Menjual Aneka Jajanan",
  description: "Pesan Martabak Manis Freshly Baked & aneka jajanan Youfee. Layanan Tausil area Nasr City & Darasah, Kairo.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="antialiased bg-[#FFFEEC] text-[#1E1B2E] min-h-screen">
        {children}
      </body>
    </html>
  );
}