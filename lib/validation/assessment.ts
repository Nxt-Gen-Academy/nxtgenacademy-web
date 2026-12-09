import { z } from 'zod';
export const assessmentSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  education: z.string().trim().min(2).max(160),
  experienceYears: z.number().min(0).max(50),
  currentRole: z.string().trim().max(120).default(''),
  industry: z.string().trim().min(2).max(120),
  skills: z.array(z.string().trim().min(1).max(60)).min(1).max(30),
  interests: z.array(z.string().trim().min(1).max(80)).min(1).max(15),
  targetRole: z.string().trim().min(2).max(120),
  targetTimelineMonths: z.number().int().min(1).max(36),
  preferredLearningHoursPerWeek: z.number().int().min(1).max(60),
  location: z.string().trim().max(100).default('India')
});
export type AssessmentInput = z.infer<typeof assessmentSchema>;
