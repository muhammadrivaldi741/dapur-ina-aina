
import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Dapur Ina Aina",
  description:
    "Sistem Pengolahan Transaksi Restoran",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">

      <body>

        <Navbar />

        {children}

      </body>

    </html>
  );
}
