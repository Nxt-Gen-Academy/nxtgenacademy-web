import * as z from "zod";

export const enquiryFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z
    .string()
    .min(10, "Phone number must be at least 10 digits")
    .regex(/^[0-9]+$/, "Phone must contain only numbers"),
  qualification: z.string().optional(),
  profession: z.string().optional(),
  course: z.string().min(1, "Please select a course"),
  source: z.string().optional(),
  message: z.string().optional(),
  whatsAppUpdates: z.boolean(),
});

export type EnquiryFormValues = z.infer<typeof enquiryFormSchema>;

export const COURSE_OPTIONS = [
  "Data Analytics",
  "Business Analytics",
  "Product Management",
  "Not sure yet",
] as const;

export const SOURCE_OPTIONS = [
  "Instagram",
  "YouTube",
  "Friend / referral",
  "Google search",
  "Other",
] as const;
