"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AdminAuditRow, AdminStudentRow } from "../components/types";

export interface AdminOverviewData {
  students: AdminStudentRow[];
  logs: AdminAuditRow[];
}

export const adminKeys = {
  all: ["admin"] as const,
  overview: () => [...adminKeys.all, "overview"] as const,
};

async function fetchAdminOverview(): Promise<AdminOverviewData> {
  const res = await fetch("/api/admin/overview", { cache: "no-store" });
  const payload = (await res.json().catch(() => ({}))) as Partial<AdminOverviewData> & {
    error?: string;
  };
  if (!res.ok) {
    throw new Error(payload.error || "Unable to load admin overview.");
  }
  return {
    students: payload.students ?? [],
    logs: payload.logs ?? [],
  };
}

export function useAdminOverviewQuery(initialData: AdminOverviewData) {
  return useQuery({
    queryKey: adminKeys.overview(),
    queryFn: fetchAdminOverview,
    initialData,
    staleTime: 30_000,
  });
}

export interface InviteStudentInput {
  full_name: string;
  email: string;
}

export interface InviteStudentResponse {
  message?: string;
}

export function useInviteStudentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (
      values: InviteStudentInput
    ): Promise<InviteStudentResponse> => {
      const res = await fetch("/api/admin/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
      };

      if (!res.ok) {
        throw new Error(payload.error || "Could not send invitation.");
      }

      return payload;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminKeys.overview() });
    },
  });
}

async function patchStudentStatus(userId: string, active: boolean) {
  const res = await fetch("/api/admin/students/status", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, active }),
  });

  const payload = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) {
    throw new Error(payload.error || "Could not update student status.");
  }
}

export function useToggleStudentStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, active }: { userId: string; active: boolean }) =>
      patchStudentStatus(userId, active),
    onSuccess: async (_data, { userId, active }) => {
      const current = queryClient.getQueryData<AdminOverviewData>(
        adminKeys.overview()
      );
      if (current) {
        queryClient.setQueryData<AdminOverviewData>(adminKeys.overview(), {
          ...current,
          students: current.students.map((s) =>
            s.userId === userId ? { ...s, active } : s
          ),
        });
      }
      await queryClient.invalidateQueries({ queryKey: adminKeys.overview() });
    },
  });
}

export function useBulkToggleStudentStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userIds,
      active,
    }: {
      userIds: string[];
      active: boolean;
    }) => {
      await Promise.all(
        userIds.map((userId) => patchStudentStatus(userId, active))
      );
    },
    onSuccess: async (_data, { userIds, active }) => {
      const current = queryClient.getQueryData<AdminOverviewData>(
        adminKeys.overview()
      );
      if (current) {
        const idSet = new Set(userIds);
        queryClient.setQueryData<AdminOverviewData>(adminKeys.overview(), {
          ...current,
          students: current.students.map((s) =>
            idSet.has(s.userId) ? { ...s, active } : s
          ),
        });
      }
      await queryClient.invalidateQueries({ queryKey: adminKeys.overview() });
    },
  });
}

export function useUpdateUserRoleMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userId,
      role,
    }: {
      userId: string;
      role: "student" | "admin";
    }) => {
      const res = await fetch("/api/admin/students/role", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!res.ok) {
        throw new Error(payload.error || "Could not update user role.");
      }
    },
    onSuccess: async (_data, { userId, role }) => {
      const current = queryClient.getQueryData<AdminOverviewData>(
        adminKeys.overview()
      );
      if (current) {
        queryClient.setQueryData<AdminOverviewData>(adminKeys.overview(), {
          ...current,
          students: current.students.map((s) =>
            s.userId === userId ? { ...s, role } : s
          ),
        });
      }
      await queryClient.invalidateQueries({ queryKey: adminKeys.overview() });
    },
  });
}

export function useDeleteUserMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userId: string) => {
      const res = await fetch(`/api/admin/students/${userId}`, {
        method: "DELETE",
      });

      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!res.ok) {
        throw new Error(payload.error || "Could not delete user.");
      }
    },
    onSuccess: async (_data, userId) => {
      const current = queryClient.getQueryData<AdminOverviewData>(
        adminKeys.overview()
      );
      if (current) {
        queryClient.setQueryData<AdminOverviewData>(adminKeys.overview(), {
          ...current,
          students: current.students.filter((s) => s.userId !== userId),
        });
      }
      await queryClient.invalidateQueries({ queryKey: adminKeys.overview() });
    },
  });
}
