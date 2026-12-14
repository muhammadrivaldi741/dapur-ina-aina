
"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import db from "@/lib/db";

export async function loginAdmin(
  username: string,
  password: string
) {
  if (!username.trim()) {
    return {
      success: false,
      message: "Username wajib diisi.",
    };
  }

  if (!password) {
    return {
      success: false,
      message: "Password wajib diisi.",
    };
  }

  let userId: number | null = null;

  try {
    const [rows] = await db.execute(
      `
      SELECT
        id_user,
        username,
        password,
        role
      FROM users
      WHERE username = ?
      AND role = 'admin'
      LIMIT 1
      `,
      [username.trim()]
    );

    const users = rows as {
      id_user: number;
      username: string;
      password: string;
      role: string;
    }[];

    const user = users[0];

    if (!user) {
      return {
        success: false,
        message:
          "Username atau password salah.",
      };
    }

    if (password !== user.password) {
      return {
        success: false,
        message:
          "Username atau password salah.",
      };
    }

    userId = user.id_user;
  } catch (error) {
    console.error(
      "Gagal melakukan login:",
      error
    );

    return {
      success: false,
      message:
        "Terjadi kesalahan saat login.",
    };
  }

  // Simpan session setelah login berhasil
  const cookieStore = await cookies();

  cookieStore.set(
    "admin_session",
    String(userId),
    {
      httpOnly: true,
      sameSite: "lax",
      secure:
        process.env.NODE_ENV ===
        "production",
      maxAge: 60 * 60 * 8,
      path: "/",
    }
  );

  // Jangan masukkan redirect ke dalam try-catch
  redirect("/produk");
}

export async function logoutAdmin() {
  const cookieStore = await cookies();

  cookieStore.delete(
    "admin_session"
  );

  redirect("/login");
}
