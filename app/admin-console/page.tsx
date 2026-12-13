import { redirect } from "next/navigation";
import { getServerAuthStatus } from "@/lib/auth-server";
import { getAdminOverviewData } from "@/lib/admin-data";
import AdminConsole from "@/app/admin/components/AdminConsole";

export const dynamic = "force-dynamic";

export default async function AdminConsolePage() {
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

  const { students, logs } = await getAdminOverviewData();
  const adminAvatarUrl =
    students.find((s) => s.userId === status.user.id)?.avatarUrl ?? null;

  return (
    <AdminConsole
      currentAdminId={status.user.id}
      adminName={status.user.name || "Admin"}
      adminEmail={status.user.email}
      adminAvatarUrl={adminAvatarUrl}
      students={students}
      logs={logs}
    />
  );
}
