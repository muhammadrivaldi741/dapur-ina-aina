
"use server";

import db from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

export async function tambahProduk(
  namaProduk: string,
  idKategori: number,
  harga: number,
  stok: number
) {
  const session = await getAdminSession();

  if (!session) {
    return {
      success: false,
      message: "Anda harus login sebagai Admin.",
    };
  }

  if (!namaProduk.trim()) {
    return {
      success: false,
      message: "Nama produk wajib diisi.",
    };
  }

  if (!idKategori) {
    return {
      success: false,
      message: "Kategori wajib dipilih.",
    };
  }

  if (harga <= 0) {
    return {
      success: false,
      message: "Harga harus lebih dari 0.",
    };
  }

  if (stok < 0) {
    return {
      success: false,
      message: "Stok tidak boleh kurang dari 0.",
    };
  }

  try {
    const status =
      stok > 0
        ? "tersedia"
        : "habis";

    await db.execute(
      `
      INSERT INTO produk
      (
        id_kategori,
        nama_produk,
        harga,
        stok,
        status
      )
      VALUES (?, ?, ?, ?, ?)
      `,
      [
        idKategori,
        namaProduk.trim(),
        harga,
        stok,
        status,
      ]
    );

    return {
      success: true,
      message:
        "Produk berhasil ditambahkan.",
    };
  } catch (error) {
    console.error(
      "Gagal menambahkan produk:",
      error
    );

    return {
      success: false,
      message:
        "Terjadi kesalahan saat menambahkan produk.",
    };
  }
}


/*
 * UPDATE STOK
 */
export async function updateStok(
  idProduk: number,
  stok: number
) {
  const session = await getAdminSession();

  if (!session) {
    return {
      success: false,
      message: "Anda harus login sebagai Admin.",
    };
  }

  if (!Number.isInteger(stok) || stok < 0) {
    return {
      success: false,
      message:
        "Stok harus berupa angka 0 atau lebih.",
    };
  }

  try {
    const status =
      stok > 0
        ? "tersedia"
        : "habis";

    const [result] =
      await db.execute(
        `
        UPDATE produk
        SET
          stok = ?,
          status = ?
        WHERE id_produk = ?
        `,
        [
          stok,
          status,
          idProduk,
        ]
      );

    const affectedRows = (
      result as {
        affectedRows: number;
      }
    ).affectedRows;

    if (affectedRows === 0) {
      return {
        success: false,
        message:
          "Produk tidak ditemukan.",
      };
    }

    return {
      success: true,
      message:
        "Stok berhasil diperbarui.",
    };
  } catch (error) {
    console.error(
      "Gagal memperbarui stok:",
      error
    );

    return {
      success: false,
      message:
        "Terjadi kesalahan saat memperbarui stok.",
    };
  }
}


/*
 * UPDATE HARGA
 */
export async function updateHarga(
  idProduk: number,
  harga: number
) {
  const session = await getAdminSession();

  if (!session) {
    return {
      success: false,
      message: "Anda harus login sebagai Admin.",
    };
  }

  if (
    typeof harga !== "number" ||
    Number.isNaN(harga) ||
    harga <= 0
  ) {
    return {
      success: false,
      message:
        "Harga harus lebih dari 0.",
    };
  }

  try {
    const [result] =
      await db.execute(
        `
        UPDATE produk
        SET harga = ?
        WHERE id_produk = ?
        `,
        [
          harga,
          idProduk,
        ]
      );

    const affectedRows = (
      result as {
        affectedRows: number;
      }
    ).affectedRows;

    if (affectedRows === 0) {
      return {
        success: false,
        message:
          "Produk tidak ditemukan.",
      };
    }

    return {
      success: true,
      message:
        "Harga berhasil diperbarui.",
    };
  } catch (error) {
    console.error(
      "Gagal memperbarui harga:",
      error
    );

    return {
      success: false,
      message:
        "Terjadi kesalahan saat memperbarui harga.",
    };
  }
}


/*
 * HAPUS PRODUK
 */
export async function hapusProduk(
  idProduk: number
) {
  const session = await getAdminSession();

  if (!session) {
    return {
      success: false,
      message: "Anda harus login sebagai Admin.",
    };
  }

  try {
    /*
     * Cek apakah produk pernah
     * digunakan dalam transaksi.
     */
    const [detailRows] =
      await db.execute(
        `
        SELECT id_detail
        FROM detail_transaksi
        WHERE id_produk = ?
        LIMIT 1
        `,
        [idProduk]
      );

    const details =
      detailRows as {
        id_detail: number;
      }[];

    if (details.length > 0) {
      return {
        success: false,
        message:
          "Produk tidak dapat dihapus karena sudah pernah digunakan dalam transaksi.",
      };
    }

    const [result] =
      await db.execute(
        `
        DELETE FROM produk
        WHERE id_produk = ?
        `,
        [idProduk]
      );

    const affectedRows = (
      result as {
        affectedRows: number;
      }
    ).affectedRows;

    if (affectedRows === 0) {
      return {
        success: false,
        message:
          "Produk tidak ditemukan.",
      };
    }

    return {
      success: true,
      message:
        "Produk berhasil dihapus.",
    };
  } catch (error) {
    console.error(
      "Gagal menghapus produk:",
      error
    );

    return {
      success: false,
      message:
        "Terjadi kesalahan saat menghapus produk.",
    };
  }
}
