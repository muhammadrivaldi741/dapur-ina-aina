import db from "@/lib/db";

export default async function Home() {
  const [products] = await db.query(`
    SELECT
      p.id_produk,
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

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <h1 className="mb-2 text-3xl font-bold">
        Dapur Ina Aina
      </h1>

      <p className="mb-8 text-gray-600">
        Daftar Menu
      </p>

      <div className="grid gap-4 md:grid-cols-3">
        {products.map((product) => (
          <div
            key={product.id_produk}
            className="rounded-lg bg-white p-5 shadow"
          >
            <h2 className="text-xl font-semibold">
              {product.nama_produk}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {product.nama_kategori}
            </p>

            <p className="mt-4 font-medium">
              Rp {Number(product.harga).toLocaleString("id-ID")}
            </p>

            <p className="mt-1 text-sm">
              Stok: {product.stok}
            </p>

            <button
              className="mt-4 w-full rounded bg-black px-4 py-2 text-white"
            >
              Pesan
            </button>
          </div>
        ))}
      </div>
    </main>
  );
}