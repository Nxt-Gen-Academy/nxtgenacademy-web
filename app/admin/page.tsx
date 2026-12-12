import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth-server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import AdminConsole from "./components/AdminConsole";
import type { AdminAuditRow, AdminStudentRow } from "./components/types";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login");
  }
  if (user.role !== "admin") {
    redirect("/dashboard");
  }

  const admin = supabaseAdmin();

  const [rolesRes, profilesRes, authUsersRes, auditRes] = await Promise.all([
    admin
      .from("user_roles")
      .select("user_id, role, active, created_at")
      .order("created_at", { ascending: false }),
    admin.from("profiles").select("id, full_name, target_role, domain"),
    admin.auth.admin.listUsers({ perPage: 200 }),
    admin
      .from("admin_audit_log")
      .select("id, actor_id, action, target_user_id, details, created_at")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  const profileMap = new Map<
    string,
    { fullName: string; targetRole: string | null; domain: string | null }
  >();
  for (const p of profilesRes.data ?? []) {
    profileMap.set(p.id, {
      fullName: p.full_name ?? "",
      targetRole: p.target_role ?? null,
      domain: p.domain ?? null,
    });
  }

  const authUserMap = new Map<
    string,
    {
      email: string;
      fullName: string;
      avatarUrl: string | null;
      emailConfirmed: boolean;
      lastSignInAt: string | null;
    }
  >();
  for (const u of authUsersRes.data?.users ?? []) {
    const meta = u.user_metadata ?? {};
    const metaName =
      (typeof meta.full_name === "string" && meta.full_name) ||
      (typeof meta.name === "string" && meta.name) ||
      "";
    const avatarUrl =
      (typeof meta.avatar_url === "string" && meta.avatar_url) ||
      (typeof meta.picture === "string" && meta.picture) ||
      null;

    authUserMap.set(u.id, {
      email: u.email ?? "",
      fullName: metaName,
      avatarUrl,
      emailConfirmed: Boolean(u.email_confirmed_at),
      lastSignInAt: u.last_sign_in_at ?? null,
    });
  }

  const students: AdminStudentRow[] = (rolesRes.data ?? []).map((r) => {
    const authInfo = authUserMap.get(r.user_id);
    const profile = profileMap.get(r.user_id);
    return {
      userId: r.user_id,
      email: authInfo?.email ?? "",
      fullName:
        profile?.fullName ||
        authInfo?.fullName ||
        authInfo?.email?.split("@")[0] ||
        "Learner",
      avatarUrl: authInfo?.avatarUrl ?? null,
      role: r.role as "student" | "admin",
      active: Boolean(r.active),
      emailConfirmed: authInfo?.emailConfirmed ?? false,
      targetRole: profile?.targetRole ?? null,
      domain: profile?.domain ?? null,
      createdAt: r.created_at,
      lastSignInAt: authInfo?.lastSignInAt ?? null,
    };
  });

  const logs: AdminAuditRow[] = (auditRes.data ?? []).map((entry) => {
    const details =
      entry.details && typeof entry.details === "object"
        ? (entry.details as Record<string, unknown>)
        : {};
    const targetFromMap = entry.target_user_id
      ? authUserMap.get(entry.target_user_id)?.email
      : undefined;
    const targetFromDetails =
      typeof details.email === "string" ? details.email : undefined;

    return {
      id: entry.id,
      action: entry.action,
      actorEmail:
        (entry.actor_id ? authUserMap.get(entry.actor_id)?.email : undefined) ??
        "System",
      targetEmail:
        targetFromMap ?? targetFromDetails ?? entry.target_user_id ?? "Unknown",
      details,
      createdAt: entry.created_at,
    };
  });

  const currentAdminRow = students.find((s) => s.userId === user.id);

  return (
    <AdminConsole
      currentAdminId={user.id}
      adminName={user.name}
      adminEmail={user.email}
      adminAvatarUrl={currentAdminRow?.avatarUrl ?? null}
      students={students}
      logs={logs}
    />
  );
}
