export interface AdminStudentRow {
  userId: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  role: "student" | "admin";
  active: boolean;
  emailConfirmed: boolean;
  targetRole: string | null;
  domain: string | null;
  createdAt: string;
  lastSignInAt: string | null;
}

export interface AdminAuditRow {
  id: number;
  action: string;
  actorEmail: string;
  targetEmail: string;
  details: Record<string, unknown>;
  createdAt: string;
}
