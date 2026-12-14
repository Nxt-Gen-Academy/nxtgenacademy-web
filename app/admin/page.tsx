import { redirect } from "next/navigation";
import { getServerAuthStatus } from "@/lib/auth-server";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const status = await getServerAuthStatus();
  if (status.state === "unauthenticated") {
    redirect("/login");
  }
  if (status.state === "denied") {
    redirect(`/login?error=${status.errorCode}`);
  }
  if (status.user.role !== "admin") {
    redirect("/dashboard/overview");
  }

  redirect("/admin-console");
}
