import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth-server";
import { getAdminOverviewData } from "@/lib/admin-data";
import AdminConsole from "./components/AdminConsole";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login");
  }
  if (user.role !== "admin") {
    redirect("/dashboard");
  }

  const { students, logs } = await getAdminOverviewData();
  const adminAvatarUrl =
    students.find((s) => s.userId === user.id)?.avatarUrl ?? null;

  return (
    <AdminConsole
      currentAdminId={user.id}
      adminName={user.name || "Admin"}
      adminEmail={user.email}
      adminAvatarUrl={adminAvatarUrl}
      students={students}
      logs={logs}
    />
  );
}
