
"use client";

type Transaction = {
  id_transaksi: number;
  tanggal: Date | string;
  username: string;
  total: number;
  status: string;
  metode: string | null;
  jumlah_bayar: number | null;
  uang_diterima: number | null;
  kembalian: number | null;
};

type Props = {
  transactions: Transaction[];
  mulai: string;
  akhir: string;
};

export default function DownloadLaporan({
  transactions,
  mulai,
  akhir,
}: Props) {
  function downloadCSV() {
    if (transactions.length === 0) {
      alert(
        "Tidak ada data laporan yang dapat di-download."
      );
      return;
    }

    // Header CSV
    const headers = [
      "ID Transaksi",
      "Tanggal",
      "Admin",
      "Total",
      "Jumlah Dibayar",
      "Uang Diterima",
      "Kembalian",
      "Metode Pembayaran",
      "Status",
    ];

    // Data transaksi
    const rows = transactions.map(
      (transaction) => [
        transaction.id_transaksi,
        formatDate(transaction.tanggal),
        transaction.username,
        transaction.total,
        transaction.jumlah_bayar ?? 0,
        transaction.uang_diterima ?? 0,
        transaction.kembalian ?? 0,
        formatMetode(transaction.metode),
        transaction.status,
      ]
    );

    // Gabungkan header + data
    const csvContent = [
      headers,
      ...rows,
    ]
      .map((row) =>
        row
          .map((value) => {
            const text = String(value);

            // Escape tanda kutip
            return `"${text.replace(/"/g, '""')}"`;
          })
          .join(",")
      )
      .join("\n");

    // Tambahkan BOM agar karakter Indonesia
    // terbaca dengan benar di Excel
    const BOM = "\uFEFF";

    const blob = new Blob(
      [BOM + csvContent],
      {
        type: "text/csv;charset=utf-8;",
      }
    );

    // Membuat URL sementara
    const url =
      URL.createObjectURL(blob);

    // Membuat link download
    const link =
      document.createElement("a");

    link.href = url;

    // Nama file berdasarkan periode
    let fileName =
      "laporan-transaksi";

    if (mulai && akhir) {
      fileName +=
        `-${mulai}-sampai-${akhir}`;
    } else if (mulai) {
      fileName +=
        `-mulai-${mulai}`;
    } else if (akhir) {
      fileName +=
        `-sampai-${akhir}`;
    }

    fileName += ".csv";

    link.download = fileName;

    // Klik link secara otomatis
    document.body.appendChild(link);
    link.click();

    // Bersihkan
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <button
      type="button"
      onClick={downloadCSV}
      disabled={
        transactions.length === 0
      }
      className="rounded-lg bg-green-600 px-6 py-2.5 font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-400"
    >
      Download CSV
    </button>
  );
}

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
