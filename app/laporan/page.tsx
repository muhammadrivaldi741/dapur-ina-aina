import db from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import DownloadLaporan from "./DownloadLaporan";

type SearchParams = {
  mulai?: string;
  akhir?: string;
};

type Transaction = {
  id_transaksi: number;
  tanggal: Date;
  username: string;
  total: number;
  status: string;
  metode: string | null;
  jumlah_bayar: number | null;
  uang_diterima: number | null;
  kembalian: number | null;
};

type PageProps = {
  searchParams: Promise<SearchParams>;
};

export default async function LaporanPage({
  searchParams,
}: PageProps) {
  // ========================================
  // CEK LOGIN ADMIN
  // ========================================

  const session = await getAdminSession();

  if (!session) {
    redirect("/login");
  }

  // ========================================
  // AMBIL PARAMETER FILTER
  // ========================================

  const params = await searchParams;

  const mulai = params.mulai || "";
  const akhir = params.akhir || "";

  // ========================================
  // VARIABLE DATA
  // ========================================

  let transactions: Transaction[] = [];
  let errorMessage = "";

  // ========================================
  // VALIDASI TANGGAL
  // ========================================

  if (mulai && akhir && mulai > akhir) {
    errorMessage =
      "Tanggal awal tidak boleh lebih besar dari tanggal akhir.";
  } else {
    try {
      // ========================================
      // QUERY DASAR
      // ========================================

      let query = `
        SELECT
          t.id_transaksi,
          t.tanggal,
          u.username,
          t.total,
          t.status,

          p.metode,
          p.jumlah_bayar,
          p.uang_diterima,
          p.kembalian

        FROM transaksi t

        JOIN users u
          ON t.id_user = u.id_user

        LEFT JOIN pembayaran p
          ON t.id_transaksi = p.id_transaksi
      `;

      const values: string[] = [];

      // ========================================
      // FILTER PERIODE
      // ========================================

      if (mulai && akhir) {
        query += `
          WHERE t.tanggal >= ?
          AND t.tanggal < DATE_ADD(?, INTERVAL 1 DAY)
        `;

        values.push(mulai, akhir);
      } else if (mulai) {
        query += `
          WHERE t.tanggal >= ?
        `;

        values.push(mulai);
      } else if (akhir) {
        query += `
          WHERE t.tanggal < DATE_ADD(?, INTERVAL 1 DAY)
        `;

        values.push(akhir);
      }

      // ========================================
      // URUTKAN BERDASARKAN TANGGAL
      // ========================================

      query += `
        ORDER BY t.tanggal DESC
      `;

      // ========================================
      // EKSEKUSI QUERY
      // ========================================

      const [rows] = await db.execute(
        query,
        values
      );

      transactions = rows as Transaction[];
    } catch (error) {
      console.error(
        "Gagal mengambil laporan:",
        error
      );

      errorMessage =
        "Terjadi kesalahan saat mengambil data laporan.";
    }
  }

  // ========================================
  // HITUNG TOTAL PENJUALAN
  // ========================================

  const totalPenjualan =
    transactions.reduce(
      (total, transaction) => {
        return (
          total +
          Number(transaction.total)
        );
      },
      0
    );

  // ========================================
  // HITUNG TOTAL UANG DITERIMA
  // ========================================

  const totalUangDiterima =
    transactions.reduce(
      (total, transaction) => {
        return (
          total +
          Number(
            transaction.uang_diterima || 0
          )
        );
      },
      0
    );

  // ========================================
  // HITUNG TOTAL KEMBALIAN
  // ========================================

  const totalKembalian =
    transactions.reduce(
      (total, transaction) => {
        return (
          total +
          Number(
            transaction.kembalian || 0
          )
        );
      },
      0
    );

  // ========================================
  // TAMPILAN
  // ========================================

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-7xl">

        {/* ================================= */}
        {/* HEADER */}
        {/* ================================= */}

        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Laporan Transaksi
            </h1>

            <p className="mt-1 text-gray-600">
              Menampilkan data transaksi berdasarkan
              periode tanggal.
            </p>
          </div>

          <Link
            href="/"
            className="rounded-lg bg-gray-800 px-5 py-2.5 text-center font-medium text-white transition hover:bg-gray-700"
          >
            Kembali
          </Link>

        </div>

        {/* ================================= */}
        {/* FILTER */}
        {/* ================================= */}

        <div className="mb-6 rounded-xl bg-white p-6 shadow">

          <h2 className="mb-4 text-lg font-semibold text-gray-800">
            Filter Periode
          </h2>

          <form
            method="GET"
            action="/laporan"
            className="flex flex-col gap-4 md:flex-row md:items-end"
          >

            {/* TANGGAL AWAL */}

            <div className="flex-1">

              <label
                htmlFor="mulai"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Tanggal Awal
              </label>

              <input
                id="mulai"
                name="mulai"
                type="date"
                defaultValue={mulai}
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />

            </div>

            {/* TANGGAL AKHIR */}

            <div className="flex-1">

              <label
                htmlFor="akhir"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Tanggal Akhir
              </label>

              <input
                id="akhir"
                name="akhir"
                type="date"
                defaultValue={akhir}
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />

            </div>

            {/* BUTTON */}

            <div className="flex gap-2">

              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-6 py-2.5 font-medium text-white transition hover:bg-blue-700"
              >
                Filter
              </button>

              <Link
                href="/laporan"
                className="rounded-lg bg-gray-200 px-6 py-2.5 font-medium text-gray-700 transition hover:bg-gray-300"
              >
                Reset
              </Link>

            </div>

          </form>

        </div>

        {/* ================================= */}
        {/* ERROR */}
        {/* ================================= */}

        {errorMessage && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {errorMessage}
          </div>
        )}

        {/* ================================= */}
        {/* RINGKASAN */}
        {/* ================================= */}

        {!errorMessage && (
          <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">

            {/* JUMLAH TRANSAKSI */}

            <div className="rounded-xl bg-white p-6 shadow">

              <p className="text-sm text-gray-500">
                Jumlah Transaksi
              </p>

              <p className="mt-2 text-3xl font-bold text-gray-800">
                {transactions.length}
              </p>

            </div>

            {/* TOTAL PENJUALAN */}

            <div className="rounded-xl bg-white p-6 shadow">

              <p className="text-sm text-gray-500">
                Total Penjualan
              </p>

              <p className="mt-2 text-2xl font-bold text-green-600">
                Rp{" "}
                {totalPenjualan.toLocaleString(
                  "id-ID"
                )}
              </p>

            </div>

            {/* TOTAL UANG DITERIMA */}

            <div className="rounded-xl bg-white p-6 shadow">

              <p className="text-sm text-gray-500">
                Total Uang Diterima
              </p>

              <p className="mt-2 text-2xl font-bold text-blue-600">
                Rp{" "}
                {totalUangDiterima.toLocaleString(
                  "id-ID"
                )}
              </p>

            </div>

            {/* TOTAL KEMBALIAN */}

            <div className="rounded-xl bg-white p-6 shadow">

              <p className="text-sm text-gray-500">
                Total Kembalian
              </p>

              <p className="mt-2 text-2xl font-bold text-orange-600">
                Rp{" "}
                {totalKembalian.toLocaleString(
                  "id-ID"
                )}
              </p>

            </div>

          </div>
        )}

        {/* ================================= */}
        {/* TABEL LAPORAN */}
        {/* ================================= */}

        <div className="overflow-hidden rounded-xl bg-white shadow">

          {/* HEADER TABEL */}

          <div className="flex flex-col gap-4 border-b border-gray-200 px-6 py-4 md:flex-row md:items-center md:justify-between">

            <div>

              <h2 className="font-semibold text-gray-800">
                Data Transaksi
              </h2>

              {mulai || akhir ? (
                <p className="mt-1 text-sm text-gray-500">
                  Periode:{" "}
                  {formatDateOnly(mulai) ||
                    "Semua"}{" "}
                  sampai{" "}
                  {formatDateOnly(akhir) ||
                    "Semua"}
                </p>
              ) : (
                <p className="mt-1 text-sm text-gray-500">
                  Menampilkan seluruh transaksi
                </p>
              )}

            </div>

            {/* DOWNLOAD */}

            {!errorMessage && (
              <DownloadLaporan
                transactions={transactions}
                mulai={mulai}
                akhir={akhir}
              />
            )}

          </div>

          {/* ================================= */}
          {/* TABLE */}
          {/* ================================= */}

          <div className="overflow-x-auto">

            <table className="w-full border-collapse">

              <thead>

                <tr className="bg-gray-50 text-left">

                  <th className="px-6 py-4 text-sm font-semibold text-gray-700">
                    ID
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-gray-700">
                    Tanggal
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-gray-700">
                    Admin
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-gray-700">
                    Total
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-gray-700">
                    Dibayar
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-gray-700">
                    Kembalian
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-gray-700">
                    Pembayaran
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-gray-700">
                    Status
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-gray-700">
                    Detail
                  </th>

                </tr>

              </thead>

              <tbody>

                {transactions.length > 0 ? (

                  transactions.map(
                    (transaction) => (

                      <tr
                        key={
                          transaction.id_transaksi
                        }
                        className="border-t border-gray-200 hover:bg-gray-50"
                      >

                        {/* ID */}

                        <td className="px-6 py-4">
                          #
                          {
                            transaction.id_transaksi
                          }
                        </td>

                        {/* TANGGAL */}

                        <td className="px-6 py-4">
                          {formatDate(
                            transaction.tanggal
                          )}
                        </td>

                        {/* ADMIN */}

                        <td className="px-6 py-4">
                          {
                            transaction.username
                          }
                        </td>

                        {/* TOTAL */}

                        <td className="px-6 py-4 font-medium">
                          Rp{" "}
                          {Number(
                            transaction.total
                          ).toLocaleString(
                            "id-ID"
                          )}
                        </td>

                        {/* UANG DIBAYARKAN */}

                        <td className="px-6 py-4 font-medium">
                          Rp{" "}
                          {Number(
                            transaction.uang_diterima ||
                              0
                          ).toLocaleString(
                            "id-ID"
                          )}
                        </td>

                        {/* KEMBALIAN */}

                        <td className="px-6 py-4 font-medium">
                          Rp{" "}
                          {Number(
                            transaction.kembalian ||
                              0
                          ).toLocaleString(
                            "id-ID"
                          )}
                        </td>

                        {/* PEMBAYARAN */}

                        <td className="px-6 py-4 capitalize">
                          {formatMetode(
                            transaction.metode
                          )}
                        </td>

                        {/* STATUS */}

                        <td className="px-6 py-4">

                          <span
                            className={`
                              rounded-full
                              px-3
                              py-1
                              text-xs
                              font-medium
                              ${
                                transaction.status ===
                                "lunas"
                                  ? "bg-green-100 text-green-700"
                                  : transaction.status ===
                                    "batal"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-yellow-100 text-yellow-700"
                              }
                            `}
                          >
                            {
                              transaction.status
                            }
                          </span>

                        </td>

                        {/* DETAIL */}

                        <td className="px-6 py-4">

                          <Link
                            href={`/laporan/${transaction.id_transaksi}`}
                            className="font-medium text-blue-600 hover:text-blue-800"
                          >
                            Lihat
                          </Link>

                        </td>

                      </tr>

                    )
                  )

                ) : (

                  <tr>

                    <td
                      colSpan={9}
                      className="px-6 py-10 text-center text-gray-500"
                    >
                      Tidak terdapat transaksi pada
                      periode yang dipilih.
                    </td>

                  </tr>

                )}

              </tbody>

            </table>

          </div>

        </div>

      </div>
    </main>
  );
}

// ========================================
// FORMAT TANGGAL + WAKTU
// ========================================

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

// ========================================
// FORMAT TANGGAL SAJA
// ========================================

function formatDateOnly(date: string) {
  if (!date) {
    return "";
  }

  const [year, month, day] =
    date.split("-");

  return `${day}/${month}/${year}`;
}

// ========================================
// FORMAT METODE PEMBAYARAN
// ========================================

function formatMetode(
  metode: string | null
) {
  if (!metode) {
    return "-";
  }

  if (metode === "kartu_kredit") {
    return "Kartu Kredit";
  }

  if (metode === "debit") {
    return "Debit";
  }

  if (metode === "tunai") {
    return "Tunai";
  }

  return metode;
}