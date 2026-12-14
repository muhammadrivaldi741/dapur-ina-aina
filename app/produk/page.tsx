
import db from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import ProductClient from "./ProductClient";

type Product = {
  id_produk: number;
  id_kategori: number;
  nama_produk: string;
  harga: number;
  stok: number;
  status: string;
  nama_kategori: string;
};

type Category = {
  id_kategori: number;
  nama_kategori: string;
};

export default async function ProductPage() {
  const session =
    await getAdminSession();

  if (!session) {
    redirect("/login");
  }

  const [productRows] =
    await db.query(`
      SELECT
        p.id_produk,
        p.id_kategori,
        p.nama_produk,
        p.harga,
        p.stok,
        p.status,
        k.nama_kategori
      FROM produk p
      JOIN kategori k
        ON p.id_kategori = k.id_kategori
      ORDER BY p.id_produk ASC
    `);

  const [categoryRows] =
    await db.query(`
      SELECT
        id_kategori,
        nama_kategori
      FROM kategori
      ORDER BY nama_kategori ASC
    `);

  const products =
    productRows as Product[];

  const categories =
    categoryRows as Category[];

  return (
    <ProductClient
      products={products}
      categories={categories}
    />
  );
}
