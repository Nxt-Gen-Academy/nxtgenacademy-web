import { z } from 'zod';
export const careerReportSchema = z.object({
  summary: z.string(),
  readinessScore: z.number().int().min(0).max(100),
  scoreExplanation: z.string(),
  careerMatches: z.array(z.object({ role: z.string(), fitScore: z.number().int().min(0).max(100), whyItFits: z.string(), watchouts: z.array(z.string()) })).min(1).max(4),
  transferableSkills: z.array(z.object({ skill: z.string(), evidence: z.string(), relevance: z.string() })),
  skillGaps: z.array(z.object({ skill: z.string(), priority: z.enum(['high','medium','low']), whyItMatters: z.string(), suggestedPractice: z.string() })),
  roadmap: z.array(z.object({ phase: z.string(), timeframe: z.string(), objectives: z.array(z.string()), deliverables: z.array(z.string()) })).min(3).max(6),
  projectIdeas: z.array(z.object({ title: z.string(), problem: z.string(), deliverable: z.string(), skillsDemonstrated: z.array(z.string()) })).min(2).max(5),
  nextActions: z.array(z.string()).min(3).max(7),
  assumptions: z.array(z.string()),
  disclaimer: z.string()
});
export type CareerReport = z.infer<typeof careerReportSchema>;
