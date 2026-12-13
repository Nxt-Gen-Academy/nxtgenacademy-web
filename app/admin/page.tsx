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

  return (
    <AdminConsole
      currentAdminId={user.id}
      adminName={user.name || "Admin"}
      adminEmail={user.email}
      adminAvatarUrl={user.avatarUrl}
      students={students}
      logs={logs}
    />
  );
}
