
import Link from "next/link";
import { getAdminSession } from "@/lib/auth";
import { logoutAdmin } from "@/app/login/actions";

export default async function Navbar() {
  const session =
    await getAdminSession();

  return (
    <nav className="border-b bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-8 py-4">
        <Link
          href="/"
          className="text-xl font-bold"
        >
          Dapur Ina Aina
        </Link>

        <div className="flex items-center gap-6">
          <Link
            href="/transaksi"
            className="text-gray-700 hover:text-black"
          >
            Transaksi
          </Link>

          {session && (
            <>
              <Link
                href="/produk"
                className="text-gray-700 hover:text-black"
              >
                Produk
              </Link>

              <Link
                href="/laporan"
                className="text-gray-700 hover:text-black"
              >
                Laporan
              </Link>

              <form
                action={logoutAdmin}
              >
                <button
                  type="submit"
                  className="rounded-lg bg-black px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800"
                >
                  Logout
                </button>
              </form>
            </>
          )}

          {!session && (
            <Link
              href="/login"
              className="rounded-lg bg-black px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800"
            >
              Login Admin
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
