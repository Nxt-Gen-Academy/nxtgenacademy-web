import * as z from "zod";

export const mentorFormSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Enter a valid phone number"),
  linkedin: z.string().url("Must be a valid URL"),
  expertise: z.string().min(1, "Please select an expertise"),
  experience: z.number().min(0, "Invalid experience"),
  goals: z.string().min(10, "Please provide more detail"),
});

export type MentorFormValues = z.infer<typeof mentorFormSchema>;
