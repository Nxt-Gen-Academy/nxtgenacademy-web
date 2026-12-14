import * as z from "zod";

export const MAX_CHAT_MESSAGE_LENGTH = 2000;

export const initialFaqSchema = z.object({
  question: z.string().trim().min(1).max(300),
  answer: z.string().trim().min(1).max(2000),
});

export const createSessionSchema = z.object({
  assessmentId: z.string().uuid("Please select a valid career assessment."),
  title: z.string().trim().min(1).max(120).optional(),
  initialFaq: initialFaqSchema.optional(),
});

export const sendMessageSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Please enter a message.")
    .max(
      MAX_CHAT_MESSAGE_LENGTH,
      `Message must be ${MAX_CHAT_MESSAGE_LENGTH} characters or fewer.`
    ),
  clientMessageId: z.string().trim().min(1).max(100).optional(),
});

export type CreateSessionInput = z.infer<typeof createSessionSchema>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
