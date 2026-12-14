
"use server";

import db from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

type TransactionItem = {
  id_produk: number;
  jumlah: number;
};

type PaymentMethod =
  | "tunai"
  | "debit"
  | "kartu_kredit";


/*
 * =====================================================
 * MEMBUAT PESANAN
 * =====================================================
 *
 * Pesanan dibuat terlebih dahulu dengan status
 * "pending" / belum dibayar.
 */
export async function buatPesanan(
  items: TransactionItem[]
) {
  const session =
    await getAdminSession();

  if (!session) {
    return {
      success: false,
      message:
        "Anda harus login sebagai Admin.",
    };
  }

  if (
    !items ||
    items.length === 0
  ) {
    return {
      success: false,
      message:
        "Belum ada produk yang dipilih.",
    };
  }

  const connection =
    await db.getConnection();

  try {
    await connection.beginTransaction();

    let total = 0;

    const detailItems: {
      id_produk: number;
      jumlah: number;
      harga: number;
      subtotal: number;
    }[] = [];

    /*
     * Cek semua produk dan stok
     */
    for (const item of items) {
      if (
        !Number.isInteger(
          item.jumlah
        ) ||
        item.jumlah <= 0
      ) {
        throw new Error(
          "Jumlah produk tidak valid."
        );
      }

      const [rows] =
        await connection.execute(
          `
          SELECT
            id_produk,
            nama_produk,
            harga,
            stok
          FROM produk
          WHERE id_produk = ?
          FOR UPDATE
          `,
          [item.id_produk]
        );

      const products =
        rows as {
          id_produk: number;
          nama_produk: string;
          harga: number;
          stok: number;
        }[];

      const product =
        products[0];

      if (!product) {
        throw new Error(
          "Produk tidak ditemukan."
        );
      }

      if (
        product.stok <
        item.jumlah
      ) {
        throw new Error(
          `Stok ${product.nama_produk} tidak mencukupi.`
        );
      }

      const harga =
        Number(product.harga);

      const subtotal =
        harga * item.jumlah;

      total += subtotal;

      detailItems.push({
        id_produk:
          product.id_produk,
        jumlah: item.jumlah,
        harga,
        subtotal,
      });
    }

    /*
     * Buat transaksi dengan status pending
     */
    const [
      transactionResult,
    ] =
      await connection.execute(
        `
        INSERT INTO transaksi
        (
          id_user,
          total,
          status
        )
        VALUES (?, ?, 'pending')
        `,
        [
          session.id_user,
          total,
        ]
      );

    const transactionId =
      (
        transactionResult as {
          insertId: number;
        }
      ).insertId;

    /*
     * Simpan detail transaksi
     * dan kurangi stok
     *
     * Stok dikurangi ketika pesanan dibuat
     * agar stok tidak bisa dipesan oleh
     * dua transaksi sekaligus.
     */
    for (const item of detailItems) {
      await connection.execute(
        `
        INSERT INTO detail_transaksi
        (
          id_transaksi,
          id_produk,
          jumlah,
          harga,
          subtotal
        )
        VALUES (?, ?, ?, ?, ?)
        `,
        [
          transactionId,
          item.id_produk,
          item.jumlah,
          item.harga,
          item.subtotal,
        ]
      );

      await connection.execute(
        `
        UPDATE produk
        SET
          stok = stok - ?,
          status =
            CASE
              WHEN stok - ? <= 0
              THEN 'habis'
              ELSE 'tersedia'
            END
        WHERE id_produk = ?
        `,
        [
          item.jumlah,
          item.jumlah,
          item.id_produk,
        ]
      );
    }

    await connection.commit();

    return {
      success: true,
      message:
        "Pesanan berhasil disimpan.",
      idTransaksi:
        transactionId,
      total,
    };
  } catch (error) {
    await connection.rollback();

    console.error(
      "Gagal membuat pesanan:",
      error
    );

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menyimpan pesanan.",
    };
  } finally {
    connection.release();
  }
}


/*
 * =====================================================
 * MEMPROSES PEMBAYARAN
 * =====================================================
 *
 * Dipanggil ketika pelanggan yang sebelumnya
 * memesan akhirnya melakukan pembayaran.
 */
export async function prosesPembayaran(
  idTransaksi: number,
  metode: PaymentMethod,
  uangDiterima: number
) {
  const session =
    await getAdminSession();

  if (!session) {
    return {
      success: false,
      message:
        "Anda harus login sebagai Admin.",
    };
  }

  const validMethods = [
    "tunai",
    "debit",
    "kartu_kredit",
  ];

  if (
    !validMethods.includes(metode)
  ) {
    return {
      success: false,
      message:
        "Metode pembayaran tidak valid.",
    };
  }

  if (
    typeof uangDiterima !==
      "number" ||
    Number.isNaN(
      uangDiterima
    ) ||
    uangDiterima < 0
  ) {
    return {
      success: false,
      message:
        "Jumlah uang yang diberikan tidak valid.",
    };
  }

  const connection =
    await db.getConnection();

  try {
    await connection.beginTransaction();

    /*
     * Ambil transaksi yang masih pending
     */
    const [transactionRows] =
      await connection.execute(
        `
        SELECT
          id_transaksi,
          total,
          status
        FROM transaksi
        WHERE id_transaksi = ?
        FOR UPDATE
        `,
        [idTransaksi]
      );

    const transactions =
      transactionRows as {
        id_transaksi: number;
        total: number;
        status: string;
      }[];

    const transaction =
      transactions[0];

    if (!transaction) {
      throw new Error(
        "Transaksi tidak ditemukan."
      );
    }

    if (
      transaction.status !==
      "pending"
    ) {
      throw new Error(
        "Transaksi ini sudah diproses atau tidak dapat dibayar."
      );
    }

    const total =
      Number(transaction.total);

    let uangBayar = 0;
    let kembalian = 0;

    /*
     * Pembayaran tunai
     */
    if (
      metode === "tunai"
    ) {
      uangBayar =
        Number(
          uangDiterima
        );

      if (
        uangBayar < total
      ) {
        throw new Error(
          `Uang pelanggan kurang. Total pembayaran Rp${total.toLocaleString(
            "id-ID"
          )}.`
        );
      }

      kembalian =
        uangBayar - total;
    } else {
      /*
       * Debit / Kartu Kredit
       */
      uangBayar = total;
      kembalian = 0;
    }

    /*
     * Update status transaksi
     */
    await connection.execute(
      `
      UPDATE transaksi
      SET status = 'lunas'
      WHERE id_transaksi = ?
      `,
      [idTransaksi]
    );

    /*
     * Simpan pembayaran
     */
    await connection.execute(
      `
      INSERT INTO pembayaran
      (
        id_transaksi,
        metode,
        jumlah_bayar,
        uang_diterima,
        kembalian
      )
      VALUES (?, ?, ?, ?, ?)
      `,
      [
        idTransaksi,
        metode,
        total,
        uangBayar,
        kembalian,
      ]
    );

    await connection.commit();

    return {
      success: true,
      message:
        "Pembayaran berhasil diproses.",
      idTransaksi,
      total,
      uangDiterima:
        uangBayar,
      kembalian,
    };
  } catch (error) {
    await connection.rollback();

    console.error(
      "Gagal memproses pembayaran:",
      error
    );

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat memproses pembayaran.",
    };
  } finally {
    connection.release();
  }
}
