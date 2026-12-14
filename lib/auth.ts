
import { cookies } from "next/headers";

export async function getAdminSession() {
  const cookieStore = await cookies();

  const session = cookieStore.get(
    "admin_session"
  );

  if (!session) {
    return null;
  }

  return {
    id_user: Number(session.value),
  };
}
