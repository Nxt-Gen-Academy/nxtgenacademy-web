import * as z from "zod";

export const roadmapIdSchema = z.string().uuid("Invalid roadmap ID.");

export const createSavedRoadmapSchema = z.object({
  reportId: z.string().uuid("Please provide a valid career report ID."),
  title: z.string().trim().min(1).max(120).optional(),
});

export const updateSavedRoadmapSchema = z
  .object({
    title: z.string().trim().min(1, "Title cannot be empty.").max(120).optional(),
    completedSteps: z
      .array(z.string().trim().min(1).max(120))
      .max(200)
      .optional(),
  })
  .refine(
    (val) => val.title !== undefined || val.completedSteps !== undefined,
    { message: "Provide title or completedSteps to update." }
  );

export type CreateSavedRoadmapInput = z.infer<typeof createSavedRoadmapSchema>;
export type UpdateSavedRoadmapInput = z.infer<typeof updateSavedRoadmapSchema>;
