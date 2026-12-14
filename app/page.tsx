
import Link from "next/link";
import db from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

type ProductCount = {
  jumlah: number;
};

type StockCount = {
  jumlah: number;
};

type TransactionCount = {
  jumlah: number;
};

type SalesTotal = {
  total: number | null;
};

export default async function Home() {
  const session =
    await getAdminSession();

  let jumlahProduk = 0;
  let jumlahStok = 0;
  let jumlahTransaksi = 0;
  let totalPenjualan = 0;

  if (session) {
    const [productRows] =
      await db.query(`
        SELECT COUNT(*) AS jumlah
        FROM produk
      `);

    const [stockRows] =
      await db.query(`
        SELECT COALESCE(
          SUM(stok),
          0
        ) AS jumlah
        FROM produk
      `);

    const [transactionRows] =
      await db.query(`
        SELECT COUNT(*) AS jumlah
        FROM transaksi
        WHERE status = 'lunas'
      `);

    const [salesRows] =
      await db.query(`
        SELECT COALESCE(
          SUM(total),
          0
        ) AS total
        FROM transaksi
        WHERE status = 'lunas'
      `);

    jumlahProduk =
      Number(
        (
          productRows as ProductCount[]
        )[0]?.jumlah ?? 0
      );

    jumlahStok =
      Number(
        (
          stockRows as StockCount[]
        )[0]?.jumlah ?? 0
      );

    jumlahTransaksi =
      Number(
        (
          transactionRows as TransactionCount[]
        )[0]?.jumlah ?? 0
      );

    totalPenjualan =
      Number(
        (
          salesRows as SalesTotal[]
        )[0]?.total ?? 0
      );
  }

  return (
    <main className="min-h-screen bg-gray-100">
      {/* Hero */}
      <section className="bg-gray-900 px-8 py-20 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-400">
            Sistem Informasi Restoran
          </p>

          <h1 className="text-5xl font-bold">
            Dapur Ina Aina
          </h1>

          <p className="mt-5 max-w-2xl text-lg text-gray-300">
            Sistem pengolahan transaksi restoran
            untuk mengelola pesanan pelanggan,
            pembayaran, produk, stok, dan laporan
            transaksi.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/transaksi"
              className="rounded-lg bg-white px-6 py-3 font-semibold text-gray-900 hover:bg-gray-200"
            >
              Mulai Transaksi
            </Link>

            {session && (
              <Link
                href="/produk"
                className="rounded-lg border border-gray-600 px-6 py-3 font-semibold hover:bg-gray-800"
              >
                Kelola Produk
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Dashboard Admin */}
      {session && (
        <section className="px-8 py-10">
          <div className="mx-auto max-w-7xl">
            <div className="mb-6">
              <h2 className="text-2xl font-bold">
                Dashboard Admin
              </h2>

              <p className="mt-1 text-gray-500">
                Ringkasan data sistem restoran.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {/* Produk */}
              <div className="rounded-xl bg-white p-6 shadow">
                <p className="text-sm font-medium text-gray-500">
                  Total Produk
                </p>

                <p className="mt-2 text-3xl font-bold">
                  {jumlahProduk}
                </p>

                <Link
                  href="/produk"
                  className="mt-4 inline-block text-sm font-semibold text-blue-600 hover:underline"
                >
                  Kelola produk →
                </Link>
              </div>

              {/* Stok */}
              <div className="rounded-xl bg-white p-6 shadow">
                <p className="text-sm font-medium text-gray-500">
                  Total Stok
                </p>

                <p className="mt-2 text-3xl font-bold">
                  {jumlahStok}
                </p>

                <Link
                  href="/produk"
                  className="mt-4 inline-block text-sm font-semibold text-blue-600 hover:underline"
                >
                  Lihat stok →
                </Link>
              </div>

              {/* Transaksi */}
              <div className="rounded-xl bg-white p-6 shadow">
                <p className="text-sm font-medium text-gray-500">
                  Transaksi Lunas
                </p>

                <p className="mt-2 text-3xl font-bold">
                  {jumlahTransaksi}
                </p>

                <Link
                  href="/laporan"
                  className="mt-4 inline-block text-sm font-semibold text-blue-600 hover:underline"
                >
                  Lihat laporan →
                </Link>
              </div>

              {/* Penjualan */}
              <div className="rounded-xl bg-white p-6 shadow">
                <p className="text-sm font-medium text-gray-500">
                  Total Penjualan
                </p>

                <p className="mt-2 text-2xl font-bold">
                  Rp{" "}
                  {totalPenjualan.toLocaleString(
                    "id-ID"
                  )}
                </p>

                <Link
                  href="/laporan"
                  className="mt-4 inline-block text-sm font-semibold text-blue-600 hover:underline"
                >
                  Lihat transaksi →
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Fitur */}
      <section className="px-8 py-16">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-8 text-3xl font-bold">
            Fitur Sistem
          </h2>

          <div className="grid gap-6 md:grid-cols-3">
            {/* Transaksi */}
            <Link
              href="/transaksi"
              className="rounded-xl bg-white p-6 shadow transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="mb-4 text-3xl">
                🛒
              </div>

              <h3 className="text-xl font-bold">
                Transaksi
              </h3>

              <p className="mt-2 text-gray-500">
                Pelanggan dapat memilih menu,
                menentukan jumlah, dan melakukan
                pembayaran.
              </p>
            </Link>

            {/* Produk */}
            <Link
              href={
                session
                  ? "/produk"
                  : "/login"
              }
              className="rounded-xl bg-white p-6 shadow transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="mb-4 text-3xl">
                📦
              </div>

              <h3 className="text-xl font-bold">
                Produk & Stok
              </h3>

              <p className="mt-2 text-gray-500">
                Admin dapat menambahkan produk dan
                memperbarui stok makanan maupun
                minuman.
              </p>
            </Link>

            {/* Laporan */}
            <Link
              href={
                session
                  ? "/laporan"
                  : "/login"
              }
              className="rounded-xl bg-white p-6 shadow transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="mb-4 text-3xl">
                📊
              </div>

              <h3 className="text-xl font-bold">
                Laporan
              </h3>

              <p className="mt-2 text-gray-500">
                Admin dapat melihat transaksi dan
                billing yang telah tersimpan.
              </p>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
