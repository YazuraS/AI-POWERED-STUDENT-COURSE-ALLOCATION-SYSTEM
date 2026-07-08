import { z } from "zod";
import { categories } from "@/lib/students";

export const studentSchema = z.object({
  registration_number: z
    .string()
    .trim()
    .min(3, "Registration number is required")
    .max(50, "Registration number must be under 50 characters"),
  name: z.string().trim().min(2, "Student name is required").max(150),
  marks: z.coerce.number().min(0, "Marks cannot be below 0").max(100, "Marks cannot exceed 100"),
  category: z.enum(categories),
  application_date: z.string().min(1, "Application date is required"),
  user_id: z.string().uuid().optional().or(z.literal(""))
});

export type StudentFormValues = z.infer<typeof studentSchema>;

