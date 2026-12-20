"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Layers } from "lucide-react";
import { toast } from "sonner";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import CoachSidebarCard from "../components/CoachSidebarCard";
import { savedRoadmapsKey } from "../components/report/SaveRoadmapButton";
import SavedRoadmapCard, {
  type SavedRoadmapRecord,
} from "./components/SavedRoadmapCard";

export default function SavedRoadmapsPage() {
  const queryClient = useQueryClient();

  const { data: roadmaps = [], isLoading } = useQuery<SavedRoadmapRecord[]>({
    queryKey: savedRoadmapsKey,
    queryFn: async () => {
      const res = await fetch("/api/roadmaps", { cache: "no-store" });
      if (!res.ok) {
        throw new Error("Failed to load saved roadmaps.");
      }
      const json = (await res.json()) as { roadmaps?: SavedRoadmapRecord[] };
      return json.roadmaps ?? [];
    },
  });

  const updateStepsMutation = useMutation({
    mutationFn: async ({
      id,
      completedSteps,
    }: {
      id: string;
      completedSteps: string[];
    }) => {
      const res = await fetch(`/api/roadmaps/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completedSteps }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        roadmap?: SavedRoadmapRecord;
        error?: string;
      };
      if (!res.ok || !json.roadmap) {
        throw new Error(json.error || "Failed to update progress.");
      }
      return json.roadmap;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<SavedRoadmapRecord[]>(savedRoadmapsKey, (prev) =>
        (prev ?? []).map((item) => (item.id === updated.id ? updated : item))
      );
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Could not update progress."
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/roadmaps/${id}`, {
        method: "DELETE",
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error || "Failed to remove roadmap.");
      }
      return id;
    },
    onSuccess: (deletedId) => {
      queryClient.setQueryData<SavedRoadmapRecord[]>(savedRoadmapsKey, (prev) =>
        (prev ?? []).filter((item) => item.id !== deletedId)
      );
      toast.success("Saved roadmap removed.");
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Could not remove roadmap."
      );
    },
  });

  const handleToggleStep = (roadmap: SavedRoadmapRecord, stepId: string) => {
    const current = new Set(roadmap.completedSteps ?? []);
    if (current.has(stepId)) {
      current.delete(stepId);
    } else {
      current.add(stepId);
    }
    updateStepsMutation.mutate({
      id: roadmap.id,
      completedSteps: Array.from(current),
    });
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 lg:gap-12 items-start">
      <div className="xl:col-span-8 space-y-8">
        <div className="flex items-center gap-4 pb-7 border-b border-border/70">
          <div className="h-10 w-10 rounded-xl bg-accent text-primary flex items-center justify-center shrink-0">
            <Layers className="h-5 w-5" />
          </div>
          <div className="space-y-2">
            <h1 className="font-heading text-2xl font-medium text-foreground">
              Saved Roadmaps
            </h1>
            <p className="text-sm text-muted-foreground">
              Your saved learning milestones and portfolio project plans
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-40 w-full rounded-2xl" />
            <Skeleton className="h-32 w-full rounded-2xl" />
          </div>
        ) : roadmaps.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center space-y-4">
            <p className="text-sm text-muted-foreground">
              No roadmaps saved yet. Generate a career report or save an existing
              roadmap from My Career Reports.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link href="/dashboard/reports" className={buttonVariants({ variant: "outline" })}>
                View Career Reports
              </Link>
              <Link href="/dashboard" className={buttonVariants()}>
                Create Roadmap
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {roadmaps.map((roadmap, idx) => (
              <SavedRoadmapCard
                key={roadmap.id}
                roadmap={roadmap}
                defaultExpanded={idx === 0}
                isUpdating={updateStepsMutation.isPending}
                isDeleting={deleteMutation.isPending}
                onToggleStep={handleToggleStep}
                onDelete={async (id) => {
                  await deleteMutation.mutateAsync(id);
                }}
              />
            ))}
          </div>
        )}
      </div>

      <div className="xl:col-span-4 xl:sticky xl:top-20">
        <CoachSidebarCard />
      </div>
    </div>
  );
}
