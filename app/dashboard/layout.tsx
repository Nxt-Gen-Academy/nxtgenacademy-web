import { redirect } from "next/navigation";
import { getServerAuthStatus } from "@/lib/auth-server";
import DashboardShell from "./components/DashboardShell";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const status = await getServerAuthStatus();
  if (status.state === "unauthenticated") {
    redirect("/login");
  }
  if (status.state === "denied") {
    redirect(`/login?error=${status.errorCode}`);
  }

  return (
    <DashboardShell
      initialUser={{
        id: status.user.id,
        name: status.user.name,
        email: status.user.email,
      }}
      userRole={status.user.role}
    >
      {children}
    </DashboardShell>
  );
}
