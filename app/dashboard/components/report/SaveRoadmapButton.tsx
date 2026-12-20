"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bookmark, BookmarkCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SavedRoadmapSummary {
  id: string;
  reportId: string | null;
}

export const savedRoadmapsKey = ["saved-roadmaps"] as const;

export default function SaveRoadmapButton({
  reportId,
}: {
  reportId?: string;
}) {
  const queryClient = useQueryClient();

  const { data: savedList = [] } = useQuery<SavedRoadmapSummary[]>({
    queryKey: savedRoadmapsKey,
    queryFn: async () => {
      const res = await fetch("/api/roadmaps");
      if (!res.ok) return [];
      const json = (await res.json()) as { roadmaps?: SavedRoadmapSummary[] };
      return json.roadmaps ?? [];
    },
    enabled: Boolean(reportId),
    staleTime: 30_000,
  });

  const isSaved = Boolean(
    reportId && savedList.some((item) => item.reportId === reportId)
  );

  const saveMutation = useMutation({
    mutationFn: async (targetReportId: string) => {
      const res = await fetch("/api/roadmaps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportId: targetReportId }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        alreadySaved?: boolean;
      };
      if (!res.ok) {
        throw new Error(json.error || "Could not save roadmap.");
      }
      return json;
    },
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: savedRoadmapsKey });
      toast.success(
        data.alreadySaved
          ? "This roadmap is already in Saved Roadmaps."
          : "Roadmap saved! Track your progress in Saved Roadmaps."
      );
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Could not save roadmap."
      );
    },
  });

  if (!reportId) return null;

  if (isSaved) {
    return (
      <Link
        href="/dashboard/roadmaps"
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "h-8 text-xs gap-1.5 border-primary/30 bg-primary/5 text-primary hover:bg-primary/10"
        )}
      >
        <BookmarkCheck className="h-3.5 w-3.5" />
        Saved · View Roadmaps
      </Link>
    );
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={saveMutation.isPending}
      onClick={() => saveMutation.mutate(reportId)}
      className="h-8 text-xs gap-1.5 cursor-pointer"
    >
      {saveMutation.isPending ? (
        <>
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          Saving...
        </>
      ) : (
        <>
          <Bookmark className="h-3.5 w-3.5 text-primary" />
          Save Roadmap
        </>
      )}
    </Button>
  );
}
