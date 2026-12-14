
"use client";

import { useState } from "react";

import {
  buatPesanan,
  prosesPembayaran,
} from "./actions";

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
  tanggal: Date | string;
  total: number;
  status: string;
};

type OrderItem = {
  id_produk: number;
  nama_produk: string;
  harga: number;
  jumlah: number;
};

type Props = {
  products: Product[];
  pendingTransactions: PendingTransaction[];
};

type PaymentMethod =
  | "tunai"
  | "debit"
  | "kartu_kredit";

export default function TransactionClient({
  products,
  pendingTransactions,
}: Props) {
  /*
   * =========================
   * PESANAN BARU
   * =========================
   */

  const [pesanan, setPesanan] =
    useState<OrderItem[]>([]);

  /*
   * =========================
   * TRANSAKSI YANG DIPILIH
   * =========================
   */

  const [
    transaksiDipilih,
    setTransaksiDipilih,
  ] = useState<PendingTransaction | null>(
    null
  );

  /*
   * =========================
   * TRANSAKSI BERHASIL DIBAYAR
   * =========================
   */

  const [
    transaksiBerhasil,
    setTransaksiBerhasil,
  ] = useState<number | null>(null);

  /*
   * =========================
   * PEMBAYARAN
   * =========================
   */

  const [
    metodePembayaran,
    setMetodePembayaran,
  ] = useState<PaymentMethod>("tunai");

  const [
    uangDibayar,
    setUangDibayar,
  ] = useState(0);

  /*
   * =========================
   * STATUS
   * =========================
   */

  const [loading, setLoading] =
    useState(false);

  const [
    loadingPembayaran,
    setLoadingPembayaran,
  ] = useState(false);

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");

  /*
   * =========================
   * FORMAT RUPIAH
   * =========================
   */

  function formatRupiah(value: number) {
    return new Intl.NumberFormat(
      "id-ID"
    ).format(value);
  }

  /*
   * =========================
   * TAMBAH PESANAN
   * =========================
   */

  function tambahPesanan(product: Product) {
    setMessage("");
    setError("");

    const existing = pesanan.find(
      (item) =>
        item.id_produk ===
        product.id_produk
    );

    if (existing) {
      if (
        existing.jumlah >=
        product.stok
      ) {
        setError(
          `Stok ${product.nama_produk} tidak mencukupi.`
        );

        return;
      }

      setPesanan(
        pesanan.map((item) =>
          item.id_produk ===
          product.id_produk
            ? {
                ...item,
                jumlah:
                  item.jumlah + 1,
              }
            : item
        )
      );

      return;
    }

    setPesanan([
      ...pesanan,
      {
        id_produk:
          product.id_produk,
        nama_produk:
          product.nama_produk,
        harga:
          Number(product.harga),
        jumlah: 1,
      },
    ]);
  }

  /*
   * =========================
   * TAMBAH JUMLAH
   * =========================
   */

  function tambahJumlah(
    idProduk: number
  ) {
    const product = products.find(
      (item) =>
        item.id_produk === idProduk
    );

    const item = pesanan.find(
      (item) =>
        item.id_produk === idProduk
    );

    if (!product || !item) {
      return;
    }

    if (
      item.jumlah >=
      product.stok
    ) {
      setError(
        `Stok ${product.nama_produk} tidak mencukupi.`
      );

      return;
    }

    setPesanan(
      pesanan.map((item) =>
        item.id_produk === idProduk
          ? {
              ...item,
              jumlah:
                item.jumlah + 1,
            }
          : item
      )
    );
  }

  /*
   * =========================
   * KURANGI JUMLAH
   * =========================
   */

  function kurangiPesanan(
    idProduk: number
  ) {
    setPesanan(
      pesanan
        .map((item) =>
          item.id_produk === idProduk
            ? {
                ...item,
                jumlah:
                  item.jumlah - 1,
              }
            : item
        )
        .filter(
          (item) =>
            item.jumlah > 0
        )
    );
  }

  /*
   * =========================
   * HAPUS PESANAN
   * =========================
   */

  function hapusPesanan(
    idProduk: number
  ) {
    setPesanan(
      pesanan.filter(
        (item) =>
          item.id_produk !== idProduk
      )
    );
  }

  /*
   * =========================
   * HITUNG TOTAL
   * =========================
   */

  function hitungTotal() {
    return pesanan.reduce(
      (total, item) =>
        total +
        item.harga *
          item.jumlah,
      0
    );
  }

  /*
   * =========================
   * SIMPAN PESANAN
   * =========================
   */

  async function simpanPesanan() {
    setMessage("");
    setError("");

    if (pesanan.length === 0) {
      setError(
        "Belum ada produk yang dipilih."
      );

      return;
    }

    setLoading(true);

    try {
      const items = pesanan.map(
        (item) => ({
          id_produk:
            item.id_produk,
          jumlah:
            item.jumlah,
        })
      );

      const result =
        await buatPesanan(items);

      if (!result.success) {
        setError(result.message);
        return;
      }

      setMessage(
        `Pesanan berhasil disimpan. ID Transaksi: #${result.idTransaksi}. Status: Belum Dibayar.`
      );

      setPesanan([]);

      window.location.reload();
    } catch (error) {
      console.error(error);

      setError(
        "Terjadi kesalahan saat menyimpan pesanan."
      );
    } finally {
      setLoading(false);
    }
  }

  /*
   * =========================
   * PILIH TRANSAKSI
   * =========================
   */

  function pilihTransaksi(
    transaction: PendingTransaction
  ) {
    setTransaksiDipilih(
      transaction
    );

    setMetodePembayaran(
      "tunai"
    );

    setUangDibayar(0);

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  /*
   * =========================
   * INPUT UANG
   * =========================
   */

  function handleUangDibayar(
    value: string
  ) {
    const angka =
      value.replace(/\D/g, "");

    if (!angka) {
      setUangDibayar(0);
      return;
    }

    setUangDibayar(
      Number(angka)
    );
  }

  /*
   * =========================
   * KEMBALIAN
   * =========================
   */

  function hitungKembalian() {
    if (!transaksiDipilih) {
      return 0;
    }

    if (
      metodePembayaran !==
      "tunai"
    ) {
      return 0;
    }

    return Math.max(
      0,
      uangDibayar -
        Number(
          transaksiDipilih.total
        )
    );
  }

  /*
   * =========================
   * KEKURANGAN
   * =========================
   */

  function hitungKekurangan() {
    if (!transaksiDipilih) {
      return 0;
    }

    if (
      metodePembayaran !==
      "tunai"
    ) {
      return 0;
    }

    return Math.max(
      0,
      Number(
        transaksiDipilih.total
      ) -
        uangDibayar
    );
  }

  /*
   * =========================
   * PROSES PEMBAYARAN
   * =========================
   */

  async function bayarTransaksi() {
    if (!transaksiDipilih) {
      return;
    }

    setMessage("");
    setError("");

    const total =
      Number(
        transaksiDipilih.total
      );

    if (
      metodePembayaran ===
        "tunai" &&
      uangDibayar < total
    ) {
      setError(
        `Uang pelanggan kurang Rp${formatRupiah(
          hitungKekurangan()
        )}.`
      );

      return;
    }

    setLoadingPembayaran(true);

    try {
      const result =
        await prosesPembayaran(
          transaksiDipilih.id_transaksi,
          metodePembayaran,
          uangDibayar
        );

      if (!result.success) {
        setError(result.message);
        return;
      }

      /*
       * Simpan ID transaksi yang
       * baru saja berhasil dibayar.
       */
      setTransaksiBerhasil(
        result.idTransaksi
      );

      setMessage(
        `Pembayaran transaksi #${result.idTransaksi} berhasil.`
      );

      setTransaksiDipilih(null);

      setUangDibayar(0);

    } catch (error) {
      console.error(error);

      setError(
        "Terjadi kesalahan saat memproses pembayaran."
      );
    } finally {
      setLoadingPembayaran(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 p-6">

      <div className="mx-auto max-w-7xl">

        <h1 className="mb-2 text-3xl font-bold text-gray-800">
          Pengolahan Transaksi
        </h1>

        <p className="mb-6 text-gray-600">
          Buat pesanan terlebih dahulu atau
          proses pembayaran pesanan yang
          belum dibayar.
        </p>


        {/* ========================= */}
        {/* MESSAGE */}
        {/* ========================= */}

        {message && (
          <div className="mb-6 rounded-lg bg-green-100 p-4 text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}


        {/* ========================= */}
        {/* PEMBAYARAN BERHASIL */}
        {/* ========================= */}

        {transaksiBerhasil && (
          <section className="mb-8 rounded-xl border border-green-200 bg-white p-6 shadow">

            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

              <div>

                <div className="flex items-center gap-2">

                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-green-600">
                    ✓
                  </div>

                  <h2 className="text-xl font-semibold text-gray-800">
                    Pembayaran Berhasil
                  </h2>

                </div>

                <p className="mt-3 text-gray-600">
                  Transaksi #
                  <span className="font-semibold text-gray-800">
                    {transaksiBerhasil}
                  </span>{" "}
                  telah berhasil dibayar.
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  Billing transaksi sudah
                  dapat dicetak.
                </p>

              </div>


              <div className="flex flex-col gap-2 sm:flex-row">

                <a
                  href={`/laporan/${transaksiBerhasil}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg bg-black px-6 py-3 text-center font-semibold text-white hover:bg-gray-800"
                >
                  Cetak Billing
                </a>

                <button
                  type="button"
                  onClick={() =>
                    setTransaksiBerhasil(
                      null
                    )
                  }
                  className="rounded-lg bg-gray-200 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-300"
                >
                  Tutup
                </button>

              </div>

            </div>

          </section>
        )}


        {/* ========================= */}
        {/* PEMBAYARAN PESANAN */}
        {/* ========================= */}

        {transaksiDipilih && (
          <section className="mb-8 rounded-xl bg-white p-6 shadow">

            <div className="mb-6 flex items-center justify-between">

              <div>

                <h2 className="text-xl font-semibold text-gray-800">
                  Pembayaran Pesanan
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Transaksi #
                  {
                    transaksiDipilih.id_transaksi
                  }
                </p>

              </div>

              <button
                type="button"
                onClick={() =>
                  setTransaksiDipilih(
                    null
                  )
                }
                className="rounded-lg bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300"
              >
                Batal
              </button>

            </div>


            {/* TOTAL */}

            <div className="mb-6 rounded-lg bg-gray-100 p-5">

              <p className="text-sm text-gray-500">
                Total yang harus dibayar
              </p>

              <p className="mt-1 text-3xl font-bold text-gray-800">
                Rp{" "}
                {formatRupiah(
                  Number(
                    transaksiDipilih.total
                  )
                )}
              </p>

            </div>


            {/* METODE PEMBAYARAN */}

            <div className="mb-5">

              <label
                htmlFor="metodePembayaran"
                className="mb-2 block font-medium text-gray-700"
              >
                Metode Pembayaran
              </label>

              <select
                id="metodePembayaran"
                value={
                  metodePembayaran
                }
                onChange={(e) =>
                  setMetodePembayaran(
                    e.target
                      .value as PaymentMethod
                  )
                }
                className="w-full rounded-lg border p-3 outline-none focus:border-black"
              >

                <option value="tunai">
                  Tunai
                </option>

                <option value="debit">
                  Debit
                </option>

                <option value="kartu_kredit">
                  Kartu Kredit
                </option>

              </select>

            </div>


            {/* UANG DITERIMA */}

            {metodePembayaran ===
              "tunai" && (

              <div className="mb-5">

                <label
                  htmlFor="uangDibayar"
                  className="mb-2 block font-medium text-gray-700"
                >
                  Uang Diterima
                </label>

                <div className="flex items-center rounded-lg border bg-white px-3 focus-within:border-black">

                  <span className="mr-2 text-gray-500">
                    Rp
                  </span>

                  <input
                    id="uangDibayar"
                    type="text"
                    inputMode="numeric"
                    value={
                      uangDibayar === 0
                        ? ""
                        : formatRupiah(
                            uangDibayar
                          )
                    }
                    onChange={(e) =>
                      handleUangDibayar(
                        e.target.value
                      )
                    }
                    placeholder="0"
                    className="w-full bg-transparent p-3 outline-none"
                  />

                </div>

              </div>

            )}


            {/* KEMBALIAN */}

            {metodePembayaran ===
              "tunai" &&
              uangDibayar > 0 && (

              <div className="mb-5">

                {hitungKekurangan() >
                0 ? (

                  <div className="rounded-lg bg-red-50 p-4 text-red-700">

                    Uang kurang:

                    <span className="ml-2 font-bold">
                      Rp{" "}
                      {formatRupiah(
                        hitungKekurangan()
                      )}
                    </span>

                  </div>

                ) : (

                  <div className="rounded-lg bg-green-50 p-4 text-green-700">

                    Kembalian:

                    <span className="ml-2 font-bold">
                      Rp{" "}
                      {formatRupiah(
                        hitungKembalian()
                      )}
                    </span>

                  </div>

                )}

              </div>

            )}


            {/* BAYAR */}

            <button
              type="button"
              onClick={
                bayarTransaksi
              }
              disabled={
                loadingPembayaran ||
                (
                  metodePembayaran ===
                    "tunai" &&
                  uangDibayar <
                    Number(
                      transaksiDipilih.total
                    )
                )
              }
              className="w-full rounded-lg bg-black px-6 py-3 font-semibold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {loadingPembayaran
                ? "Memproses Pembayaran..."
                : "Proses Pembayaran"}
            </button>

          </section>
        )}


        {/* ========================= */}
        {/* PESANAN BELUM DIBAYAR */}
        {/* ========================= */}

        <section className="mb-8 rounded-xl bg-white p-6 shadow">

          <div className="mb-5 flex items-center justify-between">

            <div>

              <h2 className="text-xl font-semibold text-gray-800">
                Pesanan Belum Dibayar
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Daftar pesanan yang sudah
                dibuat tetapi belum melakukan
                pembayaran.
              </p>

            </div>

            <span className="rounded-full bg-yellow-100 px-3 py-1 text-sm font-semibold text-yellow-700">
              {
                pendingTransactions.length
              }{" "}
              Pesanan
            </span>

          </div>


          {pendingTransactions.length ===
          0 ? (

            <div className="rounded-lg bg-gray-50 p-6 text-center text-gray-500">
              Tidak ada pesanan yang
              belum dibayar.
            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full">

                <thead>

                  <tr className="border-b text-left">

                    <th className="p-3">
                      ID Transaksi
                    </th>

                    <th className="p-3">
                      Tanggal
                    </th>

                    <th className="p-3">
                      Total
                    </th>

                    <th className="p-3">
                      Status
                    </th>

                    <th className="p-3">
                      Aksi
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {pendingTransactions.map(
                    (
                      transaction
                    ) => (

                      <tr
                        key={
                          transaction.id_transaksi
                        }
                        className="border-b last:border-b-0"
                      >

                        <td className="p-3 font-semibold">
                          #
                          {
                            transaction.id_transaksi
                          }
                        </td>

                        <td className="p-3 text-gray-600">
                          {new Intl.DateTimeFormat(
                            "id-ID",
                            {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          ).format(
                            new Date(
                              transaction.tanggal
                            )
                          )}
                        </td>

                        <td className="p-3 font-medium">
                          Rp{" "}
                          {formatRupiah(
                            Number(
                              transaction.total
                            )
                          )}
                        </td>

                        <td className="p-3">

                          <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-medium text-yellow-700">
                            Belum Dibayar
                          </span>

                        </td>

                        <td className="p-3">

                          <button
                            type="button"
                            onClick={() =>
                              pilihTransaksi(
                                transaction
                              )
                            }
                            className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
                          >
                            Bayar
                          </button>

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          )}

        </section>


        {/* ========================= */}
        {/* TRANSAKSI BARU */}
        {/* ========================= */}

        <div className="grid gap-6 lg:grid-cols-2">


          {/* MENU PRODUK */}

          <section className="rounded-xl bg-white p-6 shadow">

            <h2 className="mb-5 text-xl font-semibold text-gray-800">
              Menu Produk
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">

              {products.map(
                (product) => (

                  <div
                    key={
                      product.id_produk
                    }
                    className="rounded-lg border p-4"
                  >

                    <h3 className="font-semibold text-gray-800">
                      {
                        product.nama_produk
                      }
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      {
                        product.nama_kategori
                      }
                    </p>

                    <p className="mt-2 font-medium">
                      Rp{" "}
                      {formatRupiah(
                        Number(
                          product.harga
                        )
                      )}
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      Stok:{" "}
                      {
                        product.stok
                      }
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        tambahPesanan(
                          product
                        )
                      }
                      className="mt-4 w-full rounded-lg bg-black px-4 py-2 font-medium text-white hover:bg-gray-800"
                    >
                      Pesan
                    </button>

                  </div>

                )
              )}

            </div>

            {products.length ===
              0 && (

              <div className="rounded-lg bg-gray-50 p-6 text-center text-gray-500">
                Tidak ada produk yang
                tersedia.
              </div>

            )}

          </section>


          {/* PESANAN PELANGGAN */}

          <section className="rounded-xl bg-white p-6 shadow">

            <h2 className="mb-5 text-xl font-semibold text-gray-800">
              Pesanan Pelanggan
            </h2>


            {pesanan.length ===
            0 ? (

              <div className="rounded-lg bg-gray-50 p-8 text-center text-gray-500">
                Belum ada produk yang
                dipilih.
              </div>

            ) : (

              <div className="space-y-4">

                {pesanan.map(
                  (item) => (

                    <div
                      key={
                        item.id_produk
                      }
                      className="rounded-lg border p-4"
                    >

                      <div className="flex items-start justify-between gap-4">

                        <div>

                          <h3 className="font-semibold">
                            {
                              item.nama_produk
                            }
                          </h3>

                          <p className="text-sm text-gray-500">
                            Rp{" "}
                            {formatRupiah(
                              item.harga
                            )}
                          </p>

                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            hapusPesanan(
                              item.id_produk
                            )
                          }
                          className="text-sm font-medium text-red-600 hover:text-red-800"
                        >
                          Hapus
                        </button>

                      </div>


                      <div className="mt-4 flex items-center justify-between">

                        <div className="flex items-center gap-3">

                          <button
                            type="button"
                            onClick={() =>
                              kurangiPesanan(
                                item.id_produk
                              )
                            }
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-200 font-bold hover:bg-gray-300"
                          >
                            −
                          </button>

                          <span className="w-8 text-center font-semibold">
                            {
                              item.jumlah
                            }
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              tambahJumlah(
                                item.id_produk
                              )
                            }
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-200 font-bold hover:bg-gray-300"
                          >
                            +
                          </button>

                        </div>


                        <p className="font-semibold">
                          Rp{" "}
                          {formatRupiah(
                            item.harga *
                              item.jumlah
                          )}
                        </p>

                      </div>

                    </div>

                  )
                )}


                {/* TOTAL */}

                <div className="border-t pt-4">

                  <div className="flex items-center justify-between text-lg font-bold">

                    <span>
                      Total
                    </span>

                    <span>
                      Rp{" "}
                      {formatRupiah(
                        hitungTotal()
                      )}
                    </span>

                  </div>

                </div>


                {/* SIMPAN */}

                <button
                  type="button"
                  onClick={
                    simpanPesanan
                  }
                  disabled={
                    loading
                  }
                  className="w-full rounded-lg bg-black px-6 py-3 font-semibold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-400"
                >
                  {loading
                    ? "Menyimpan Pesanan..."
                    : "Simpan Pesanan"}
                </button>

                <p className="text-center text-sm text-gray-500">
                  Pembayaran dapat dilakukan
                  setelah pesanan disimpan.
                </p>

              </div>

            )}

          </section>

        </div>

      </div>

    </main>
  );
}
