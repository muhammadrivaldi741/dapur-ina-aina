
"use client";

import { useState } from "react";

import {
  tambahProduk,
  updateStok,
  updateHarga,
  hapusProduk,
} from "./actions";

type Product = {
  id_produk: number;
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

type ProductClientProps = {
  products: Product[];
  categories: Category[];
};

export default function ProductClient({
  products,
  categories,
}: ProductClientProps) {
  /*
   * =========================
   * TAMBAH PRODUK
   * =========================
   */

  const [namaProduk, setNamaProduk] =
    useState("");

  const [idKategori, setIdKategori] =
    useState("");

  const [harga, setHarga] =
    useState(0);

  const [hargaInput, setHargaInput] =
    useState("");

  const [stok, setStok] =
    useState(0);

  const [loading, setLoading] =
    useState(false);

  /*
   * =========================
   * UPDATE STOK
   * =========================
   */

  const [stokEdit, setStokEdit] =
    useState<{
      [id: number]: string;
    }>({});

  const [loadingStok, setLoadingStok] =
    useState<number | null>(null);

  /*
   * =========================
   * UPDATE HARGA
   * =========================
   */

  const [hargaEdit, setHargaEdit] =
    useState<{
      [id: number]: string;
    }>({});

  const [loadingHarga, setLoadingHarga] =
    useState<number | null>(null);

  /*
   * =========================
   * HAPUS PRODUK
   * =========================
   */

  const [loadingHapus, setLoadingHapus] =
    useState<number | null>(null);

  /*
   * =========================
   * MESSAGE
   * =========================
   */

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");


  /*
   * =========================
   * FORMAT RUPIAH
   * =========================
   */

  function formatRupiah(
    value: number
  ) {
    return new Intl.NumberFormat(
      "id-ID"
    ).format(value);
  }


  /*
   * =========================
   * INPUT HARGA TAMBAH PRODUK
   * =========================
   */

  function handleHargaChange(
    value: string
  ) {
    const angka =
      value.replace(/\D/g, "");

    if (!angka) {
      setHargaInput("");
      setHarga(0);
      return;
    }

    const nilai = Number(angka);

    setHarga(nilai);

    setHargaInput(
      formatRupiah(nilai)
    );
  }


  /*
   * =========================
   * TAMBAH PRODUK
   * =========================
   */

  async function handleTambahProduk(
    e: React.FormEvent
  ) {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!namaProduk.trim()) {
      setError(
        "Nama produk wajib diisi."
      );
      return;
    }

    if (!idKategori) {
      setError(
        "Kategori wajib dipilih."
      );
      return;
    }

    if (harga <= 0) {
      setError(
        "Harga harus lebih dari 0."
      );
      return;
    }

    if (stok < 0) {
      setError(
        "Stok tidak boleh kurang dari 0."
      );
      return;
    }

    setLoading(true);

    try {
      const result =
        await tambahProduk(
          namaProduk,
          Number(idKategori),
          harga,
          stok
        );

      if (!result.success) {
        setError(result.message);
        return;
      }

      setMessage(
        "Produk berhasil ditambahkan."
      );

      setNamaProduk("");
      setIdKategori("");
      setHarga(0);
      setHargaInput("");
      setStok(0);

      window.location.reload();
    } catch (error) {
      console.error(error);

      setError(
        "Terjadi kesalahan saat menambahkan produk."
      );
    } finally {
      setLoading(false);
    }
  }


  /*
   * =========================
   * INPUT STOK
   * =========================
   */

  function handleStokEdit(
    idProduk: number,
    value: string
  ) {
    const angka =
      value.replace(/\D/g, "");

    setStokEdit((previous) => ({
      ...previous,
      [idProduk]: angka,
    }));
  }


  /*
   * =========================
   * SIMPAN STOK
   * =========================
   */

  async function handleUpdateStok(
    product: Product
  ) {
    setMessage("");
    setError("");

    const value =
      stokEdit[product.id_produk] ??
      String(product.stok);

    const nilaiStok =
      Number(value);

    if (
      !Number.isInteger(nilaiStok) ||
      nilaiStok < 0
    ) {
      setError(
        `Stok ${product.nama_produk} tidak valid.`
      );
      return;
    }

    setLoadingStok(
      product.id_produk
    );

    try {
      const result =
        await updateStok(
          product.id_produk,
          nilaiStok
        );

      if (!result.success) {
        setError(result.message);
        return;
      }

      setMessage(
        `Stok ${product.nama_produk} berhasil diperbarui.`
      );

      window.location.reload();
    } catch (error) {
      console.error(error);

      setError(
        "Terjadi kesalahan saat memperbarui stok."
      );
    } finally {
      setLoadingStok(null);
    }
  }


  /*
   * =========================
   * INPUT HARGA EDIT
   * =========================
   */

  function handleHargaEdit(
    idProduk: number,
    value: string
  ) {
    const angka =
      value.replace(/\D/g, "");

    setHargaEdit((previous) => ({
      ...previous,
      [idProduk]: angka
        ? formatRupiah(
            Number(angka)
          )
        : "",
    }));
  }


  /*
   * =========================
   * SIMPAN HARGA
   * =========================
   */

  async function handleUpdateHarga(
    product: Product
  ) {
    setMessage("");
    setError("");

    const input =
      hargaEdit[product.id_produk] ??
      formatRupiah(
        Number(product.harga)
      );

    const angka =
      input.replace(/\D/g, "");

    const nilaiHarga =
      Number(angka);

    if (
      !nilaiHarga ||
      nilaiHarga <= 0
    ) {
      setError(
        `Harga ${product.nama_produk} harus lebih dari 0.`
      );
      return;
    }

    setLoadingHarga(
      product.id_produk
    );

    try {
      const result =
        await updateHarga(
          product.id_produk,
          nilaiHarga
        );

      if (!result.success) {
        setError(result.message);
        return;
      }

      setMessage(
        `Harga ${product.nama_produk} berhasil diperbarui.`
      );

      window.location.reload();
    } catch (error) {
      console.error(error);

      setError(
        "Terjadi kesalahan saat memperbarui harga."
      );
    } finally {
      setLoadingHarga(null);
    }
  }


  /*
   * =========================
   * HAPUS PRODUK
   * =========================
   */

  async function handleHapusProduk(
    product: Product
  ) {
    const yakin =
      window.confirm(
        `Apakah Anda yakin ingin menghapus produk "${product.nama_produk}"?`
      );

    if (!yakin) {
      return;
    }

    setMessage("");
    setError("");

    setLoadingHapus(
      product.id_produk
    );

    try {
      const result =
        await hapusProduk(
          product.id_produk
        );

      if (!result.success) {
        setError(result.message);
        return;
      }

      setMessage(
        `Produk ${product.nama_produk} berhasil dihapus.`
      );

      window.location.reload();
    } catch (error) {
      console.error(error);

      setError(
        "Terjadi kesalahan saat menghapus produk."
      );
    } finally {
      setLoadingHapus(null);
    }
  }


  return (
    <main className="min-h-screen bg-gray-100 p-8">

      <div className="mx-auto max-w-7xl">

        <h1 className="mb-2 text-3xl font-bold">
          Kelola Produk
        </h1>

        <p className="mb-8 text-gray-500">
          Tambahkan produk dan kelola
          harga serta stok produk.
        </p>


        {/* MESSAGE */}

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
        {/* TAMBAH PRODUK */}
        {/* ========================= */}

        <section className="mb-8 rounded-lg bg-white p-6 shadow">

          <h2 className="mb-6 text-xl font-semibold">
            Tambah Produk
          </h2>

          <form
            onSubmit={
              handleTambahProduk
            }
            className="grid gap-5 md:grid-cols-2"
          >

            {/* NAMA PRODUK */}

            <div>

              <label
                htmlFor="namaProduk"
                className="mb-2 block font-medium"
              >
                Nama Produk
              </label>

              <input
                id="namaProduk"
                type="text"
                value={namaProduk}
                onChange={(e) =>
                  setNamaProduk(
                    e.target.value
                  )
                }
                placeholder="Contoh: Nasi Goreng"
                className="w-full rounded-lg border p-3 outline-none focus:border-black"
              />

            </div>


            {/* KATEGORI */}

            <div>

              <label
                htmlFor="kategori"
                className="mb-2 block font-medium"
              >
                Kategori
              </label>

              <select
                id="kategori"
                value={idKategori}
                onChange={(e) =>
                  setIdKategori(
                    e.target.value
                  )
                }
                className="w-full rounded-lg border p-3 outline-none focus:border-black"
              >

                <option value="">
                  Pilih kategori
                </option>

                {categories.map(
                  (category) => (
                    <option
                      key={
                        category.id_kategori
                      }
                      value={
                        category.id_kategori
                      }
                    >
                      {
                        category.nama_kategori
                      }
                    </option>
                  )
                )}

              </select>

            </div>


            {/* HARGA */}

            <div>

              <label
                htmlFor="harga"
                className="mb-2 block font-medium"
              >
                Harga
              </label>

              <div className="flex items-center rounded-lg border bg-white px-3 focus-within:border-black">

                <span className="mr-2 text-gray-500">
                  Rp
                </span>

                <input
                  id="harga"
                  type="text"
                  inputMode="numeric"
                  value={hargaInput}
                  onChange={(e) =>
                    handleHargaChange(
                      e.target.value
                    )
                  }
                  placeholder="0"
                  className="w-full bg-transparent p-3 outline-none"
                />

              </div>

              <p className="mt-1 text-sm text-gray-500">
                Contoh: 25.000
              </p>

            </div>


            {/* STOK */}

            <div>

              <label
                htmlFor="stok"
                className="mb-2 block font-medium"
              >
                Stok
              </label>

              <input
                id="stok"
                type="number"
                min={0}
                value={
                  stok === 0
                    ? ""
                    : stok
                }
                onChange={(e) =>
                  setStok(
                    Number(
                      e.target.value
                    )
                  )
                }
                placeholder="Masukkan stok"
                className="w-full rounded-lg border p-3 outline-none focus:border-black"
              />

            </div>


            {/* BUTTON */}

            <div className="md:col-span-2">

              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-black px-6 py-3 font-semibold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-400"
              >
                {loading
                  ? "Menyimpan..."
                  : "Tambah Produk"}
              </button>

            </div>

          </form>

        </section>


        {/* ========================= */}
        {/* DAFTAR PRODUK */}
        {/* ========================= */}

        <section>

          <h2 className="mb-4 text-xl font-semibold">
            Daftar Produk
          </h2>

          <div className="overflow-hidden rounded-lg bg-white shadow">

            <div className="overflow-x-auto">

              <table className="w-full min-w-[1000px]">

                <thead className="bg-gray-100">

                  <tr>

                    <th className="p-4 text-left">
                      Produk
                    </th>

                    <th className="p-4 text-left">
                      Kategori
                    </th>

                    <th className="p-4 text-left">
                      Harga
                    </th>

                    <th className="p-4 text-left">
                      Stok
                    </th>

                    <th className="p-4 text-left">
                      Status
                    </th>

                    <th className="p-4 text-left">
                      Aksi
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {products.map(
                    (product) => (

                      <tr
                        key={
                          product.id_produk
                        }
                        className="border-t"
                      >

                        {/* PRODUK */}

                        <td className="p-4">

                          <div className="font-medium">
                            {
                              product.nama_produk
                            }
                          </div>

                        </td>


                        {/* KATEGORI */}

                        <td className="p-4">
                          {
                            product.nama_kategori
                          }
                        </td>


                        {/* HARGA */}

                        <td className="p-4">

                          <div className="flex items-center gap-2">

                            <div className="flex items-center rounded-lg border bg-white px-3">

                              <span className="mr-1 text-gray-500">
                                Rp
                              </span>

                              <input
                                type="text"
                                inputMode="numeric"
                                value={
                                  hargaEdit[
                                    product.id_produk
                                  ] ??
                                  formatRupiah(
                                    Number(
                                      product.harga
                                    )
                                  )
                                }
                                onChange={(e) =>
                                  handleHargaEdit(
                                    product.id_produk,
                                    e.target.value
                                  )
                                }
                                className="w-28 bg-transparent py-2 outline-none"
                              />

                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateHarga(
                                  product
                                )
                              }
                              disabled={
                                loadingHarga ===
                                product.id_produk
                              }
                              className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                            >
                              {loadingHarga ===
                              product.id_produk
                                ? "..."
                                : "Simpan"}
                            </button>

                          </div>

                        </td>


                        {/* STOK */}

                        <td className="p-4">

                          <div className="flex items-center gap-2">

                            <input
                              type="number"
                              min={0}
                              value={
                                stokEdit[
                                  product.id_produk
                                ] ??
                                product.stok
                              }
                              onChange={(e) =>
                                handleStokEdit(
                                  product.id_produk,
                                  e.target.value
                                )
                              }
                              className="w-20 rounded-lg border px-3 py-2 outline-none focus:border-black"
                            />

                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateStok(
                                  product
                                )
                              }
                              disabled={
                                loadingStok ===
                                product.id_produk
                              }
                              className="rounded-lg bg-black px-3 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-400"
                            >
                              {loadingStok ===
                              product.id_produk
                                ? "..."
                                : "Simpan"}
                            </button>

                          </div>

                        </td>


                        {/* STATUS */}

                        <td className="p-4">

                          <span
                            className={
                              product.status ===
                              "tersedia"
                                ? "rounded-full bg-green-100 px-3 py-1 text-sm text-green-700"
                                : "rounded-full bg-red-100 px-3 py-1 text-sm text-red-700"
                            }
                          >
                            {
                              product.status
                            }
                          </span>

                        </td>


                        {/* HAPUS */}

                        <td className="p-4">

                          <button
                            type="button"
                            onClick={() =>
                              handleHapusProduk(
                                product
                              )
                            }
                            disabled={
                              loadingHapus ===
                              product.id_produk
                            }
                            className="rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                          >
                            {loadingHapus ===
                            product.id_produk
                              ? "Menghapus..."
                              : "Hapus"}
                          </button>

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          </div>

        </section>

      </div>

    </main>
  );
}
