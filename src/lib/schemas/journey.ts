import { z } from "zod";

export const JourneyEventSchema = z.object({
  id: z.string(),
  date: z.string(),
  type: z.enum(["report", "medicine", "consultation", "test", "assessment"]),
  title: z.string(),
  description: z.string().optional(),
  status: z.enum(["completed", "upcoming"]),
  healthScore: z.number().min(0).max(100).optional(),
  sourceRefId: z.string().optional(),
});

export type JourneyEvent = z.infer<typeof JourneyEventSchema>;

export const MilestoneSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  percentage: z.number().min(0).max(100),
  status: z.enum(["completed", "active", "upcoming"]),
  color: z.string(),
});

export type Milestone = z.infer<typeof MilestoneSchema>;
