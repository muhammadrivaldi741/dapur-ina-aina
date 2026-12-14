
import db from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import PrintBilling from "./PrintBilling";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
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

type DetailTransaction = {
  id_detail: number;
  nama_produk: string;
  jumlah: number;
  harga: number;
  subtotal: number;
};

export default async function DetailLaporanPage({
  params,
}: PageProps) {

  const session =
    await getAdminSession();

  if (!session) {
    redirect("/login");
  }

  const { id } = await params;

  const idTransaksi =
    Number(id);

  if (
    !Number.isInteger(
      idTransaksi
    ) ||
    idTransaksi <= 0
  ) {
    return (
      <main className="min-h-screen bg-gray-100 p-6">

        <div className="mx-auto max-w-3xl rounded-xl bg-white p-8 text-center shadow">

          <h1 className="text-2xl font-bold text-red-600">
            ID Transaksi Tidak Valid
          </h1>

          <Link
            href="/laporan"
            className="mt-6 inline-block rounded-lg bg-black px-5 py-3 font-medium text-white"
          >
            Kembali ke Laporan
          </Link>

        </div>

      </main>
    );
  }

  /*
   * =========================
   * DATA TRANSAKSI
   * =========================
   */

  const [
    transactionRows,
  ] = await db.execute(
    `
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
      ON t.id_transaksi =
         p.id_transaksi

    WHERE t.id_transaksi = ?

    LIMIT 1
    `,
    [idTransaksi]
  );

  const transactions =
    transactionRows as Transaction[];

  const transaction =
    transactions[0];

  if (!transaction) {
    return (
      <main className="min-h-screen bg-gray-100 p-6">

        <div className="mx-auto max-w-3xl rounded-xl bg-white p-8 text-center shadow">

          <h1 className="text-2xl font-bold text-gray-800">
            Transaksi Tidak Ditemukan
          </h1>

          <p className="mt-2 text-gray-500">
            Transaksi #
            {idTransaksi} tidak
            ditemukan.
          </p>

          <Link
            href="/laporan"
            className="mt-6 inline-block rounded-lg bg-black px-5 py-3 font-medium text-white"
          >
            Kembali ke Laporan
          </Link>

        </div>

      </main>
    );
  }


  /*
   * =========================
   * DETAIL TRANSAKSI
   * =========================
   */

  const [
    detailRows,
  ] = await db.execute(
    `
    SELECT
      dt.id_detail,
      p.nama_produk,
      dt.jumlah,
      dt.harga,
      dt.subtotal

    FROM detail_transaksi dt

    JOIN produk p
      ON dt.id_produk =
         p.id_produk

    WHERE dt.id_transaksi = ?

    ORDER BY dt.id_detail ASC
    `,
    [idTransaksi]
  );

  const details =
    detailRows as DetailTransaction[];


  return (
    <main className="min-h-screen bg-gray-100 p-6">

      <div className="mx-auto max-w-3xl">

        {/* ========================= */}
        {/* ACTION */}
        {/* ========================= */}

        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

          <Link
            href="/laporan"
            className="rounded-lg bg-gray-200 px-5 py-2.5 text-center font-medium text-gray-700 hover:bg-gray-300"
          >
            ← Kembali
          </Link>

          {transaction.status ===
            "lunas" && (
            <PrintBilling />
          )}

        </div>


        {/* ========================= */}
        {/* BILLING */}
        {/* ========================= */}

        <div
          id="billing"
          className="rounded-xl bg-white p-8 shadow"
        >

          {/* HEADER */}

          <div className="border-b pb-6 text-center">

            <h1 className="text-3xl font-bold text-gray-800">
              DAPUR INA AINA
            </h1>

            <p className="mt-1 text-gray-500">
              Billing Transaksi
            </p>

          </div>


          {/* INFO TRANSAKSI */}

          <div className="grid gap-3 border-b py-6 sm:grid-cols-2">

            <div>

              <p className="text-sm text-gray-500">
                No. Transaksi
              </p>

              <p className="font-semibold">
                #
                {
                  transaction.id_transaksi
                }
              </p>

            </div>

            <div>

              <p className="text-sm text-gray-500">
                Tanggal
              </p>

              <p className="font-semibold">
                {formatDate(
                  transaction.tanggal
                )}
              </p>

            </div>

            <div>

              <p className="text-sm text-gray-500">
                Admin
              </p>

              <p className="font-semibold">
                {
                  transaction.username
                }
              </p>

            </div>

            <div>

              <p className="text-sm text-gray-500">
                Status
              </p>

              <span
                className={
                  transaction.status ===
                  "lunas"
                    ? "inline-block rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700"
                    : "inline-block rounded-full bg-yellow-100 px-3 py-1 text-sm font-medium text-yellow-700"
                }
              >
                {
                  transaction.status ===
                  "lunas"
                    ? "Lunas"
                    : transaction.status
                }
              </span>

            </div>

          </div>


          {/* DETAIL PRODUK */}

          <div className="py-6">

            <h2 className="mb-4 text-lg font-semibold text-gray-800">
              Detail Pesanan
            </h2>

            <div className="overflow-x-auto">

              <table className="w-full">

                <thead>

                  <tr className="border-b">

                    <th className="p-3 text-left text-sm font-semibold text-gray-600">
                      Produk
                    </th>

                    <th className="p-3 text-center text-sm font-semibold text-gray-600">
                      Jumlah
                    </th>

                    <th className="p-3 text-right text-sm font-semibold text-gray-600">
                      Harga
                    </th>

                    <th className="p-3 text-right text-sm font-semibold text-gray-600">
                      Subtotal
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {details.map(
                    (detail) => (

                      <tr
                        key={
                          detail.id_detail
                        }
                        className="border-b"
                      >

                        <td className="p-3">
                          {
                            detail.nama_produk
                          }
                        </td>

                        <td className="p-3 text-center">
                          {
                            detail.jumlah
                          }
                        </td>

                        <td className="p-3 text-right">
                          Rp{" "}
                          {formatRupiah(
                            Number(
                              detail.harga
                            )
                          )}
                        </td>

                        <td className="p-3 text-right font-medium">
                          Rp{" "}
                          {formatRupiah(
                            Number(
                              detail.subtotal
                            )
                          )}
                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          </div>


          {/* PEMBAYARAN */}

          <div className="border-t pt-6">

            <div className="ml-auto max-w-md space-y-3">

              {/* TOTAL */}

              <div className="flex justify-between">

                <span className="text-gray-600">
                  Total
                </span>

                <span className="font-bold">
                  Rp{" "}
                  {formatRupiah(
                    Number(
                      transaction.total
                    )
                  )}
                </span>

              </div>


              {/* UANG DITERIMA */}

              <div className="flex justify-between">

                <span className="text-gray-600">
                  Uang Diterima
                </span>

                <span className="font-medium">
                  Rp{" "}
                  {formatRupiah(
                    Number(
                      transaction.uang_diterima ||
                        0
                    )
                  )}
                </span>

              </div>


              {/* KEMBALIAN */}

              <div className="flex justify-between">

                <span className="text-gray-600">
                  Kembalian
                </span>

                <span className="font-medium">
                  Rp{" "}
                  {formatRupiah(
                    Number(
                      transaction.kembalian ||
                        0
                    )
                  )}
                </span>

              </div>


              {/* METODE */}

              <div className="flex justify-between">

                <span className="text-gray-600">
                  Metode Pembayaran
                </span>

                <span className="font-medium">
                  {formatMetode(
                    transaction.metode
                  )}
                </span>

              </div>

            </div>

          </div>


          {/* FOOTER */}

          <div className="mt-8 border-t pt-6 text-center text-sm text-gray-500">

            <p>
              Terima kasih telah
              melakukan transaksi
              di Dapur Ina Aina.
            </p>

          </div>

        </div>

      </div>

    </main>
  );
}


/*
 * =========================
 * FORMAT TANGGAL
 * =========================
 */

function formatDate(
  date: Date | string
) {
  return new Intl.DateTimeFormat(
    "id-ID",
    {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }
  ).format(new Date(date));
}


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
 * FORMAT METODE
 * =========================
 */

function formatMetode(
  metode: string | null
) {
  if (!metode) {
    return "-";
  }

  if (metode === "tunai") {
    return "Tunai";
  }

  if (metode === "debit") {
    return "Debit";
  }

  if (
    metode ===
    "kartu_kredit"
  ) {
    return "Kartu Kredit";
  }

  return metode;
}
