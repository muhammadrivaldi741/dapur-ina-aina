
import db from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import TransactionClient from "./TransactionClient";

type Product = {
  id_produk: number;
  nama_produk: string;
  harga: number;
  stok: number;
  status: string;
  nama_kategori: string;
};

type PendingTransaction = {
  id_transaksi: number;
  tanggal: Date;
  total: number;
  status: string;
};

export default async function TransactionPage() {
  const session =
    await getAdminSession();

  if (!session) {
    redirect("/login");
  }

  /*
   * =========================
   * PRODUK TERSEDIA
   * =========================
   */

  const [productRows] =
    await db.query(`
      SELECT
        p.id_produk,
        p.nama_produk,
        p.harga,
        p.stok,
        p.status,
        k.nama_kategori
      FROM produk p
      JOIN kategori k
        ON p.id_kategori =
           k.id_kategori
      WHERE p.status =
        'tersedia'
      ORDER BY
        p.id_produk ASC
    `);

  const products =
    productRows as Product[];


  /*
   * =========================
   * PESANAN BELUM DIBAYAR
   * =========================
   */

  const [pendingRows] =
    await db.query(`
      SELECT
        id_transaksi,
        tanggal,
        total,
        status
      FROM transaksi
      WHERE status =
        'pending'
      ORDER BY
        tanggal ASC
    `);

  const pendingTransactions =
    pendingRows as PendingTransaction[];


  return (
    <TransactionClient
      products={products}
      pendingTransactions={
        pendingTransactions
      }
    />
  );
}
