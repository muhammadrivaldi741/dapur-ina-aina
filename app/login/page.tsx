
"use client";

import { useState } from "react";
import { loginAdmin } from "./actions";

export default function LoginPage() {
  const [username, setUsername] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [error, setError] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  async function handleLogin(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const result =
        await loginAdmin(
          username,
          password
        );

      if (!result?.success) {
        setError(
          result?.message ??
            "Login gagal."
        );
      }
    } catch (error) {
      console.error(error);

      setError(
        "Terjadi kesalahan saat login."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold">
            Dapur Ina Aina
          </h1>

          <p className="mt-2 text-gray-500">
            Login Admin
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-lg bg-red-100 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <form
          onSubmit={handleLogin}
          className="space-y-5"
        >
          <div>
            <label className="mb-2 block font-medium">
              Username
            </label>

            <input
              type="text"
              value={username}
              onChange={(e) =>
                setUsername(
                  e.target.value
                )
              }
              placeholder="Masukkan username"
              className="w-full rounded-lg border p-3 outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) =>
                setPassword(
                  e.target.value
                )
              }
              placeholder="Masukkan password"
              className="w-full rounded-lg border p-3 outline-none focus:border-black"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-black px-5 py-3 font-semibold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            {loading
              ? "Memproses..."
              : "Login"}
          </button>
        </form>

        {/* <div className="mt-6 rounded-lg bg-gray-100 p-4 text-sm text-gray-600">
          <p className="font-semibold">
            Akun demo
          </p>

          <p>
            Username: admin
          </p>

          <p>
            Password: admin123
          </p>
        </div> */}
      </div>
    </main>
  );
}
