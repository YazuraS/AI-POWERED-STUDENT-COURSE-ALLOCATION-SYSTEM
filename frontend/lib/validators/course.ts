import { z } from "zod";

export const courseSchema = z.object({
  name: z.string().trim().min(2, "Course name is required").max(150, "Course name must be under 150 characters"),
  total_seats: z.coerce.number().int("Seats must be a whole number").min(1, "Total seats must be at least 1"),
  is_active: z.boolean()
});

export const seatMatrixSchema = z
  .object({
    course_id: z.string().uuid(),
    total_seats: z.number().int().min(1),
    general_seats: z.coerce.number().int().min(0),
    obc_seats: z.coerce.number().int().min(0),
    sc_seats: z.coerce.number().int().min(0),
    st_seats: z.coerce.number().int().min(0)
  })
  .superRefine((value, ctx) => {
    const reserved = value.general_seats + value.obc_seats + value.sc_seats + value.st_seats;
    if (reserved <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "At least one reserved seat is required",
        path: ["general_seats"]
      });
    }

    if (reserved > value.total_seats) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Reserved seats cannot exceed total course seats",
        path: ["general_seats"]
      });
    }
  });

export type CourseFormValues = z.infer<typeof courseSchema>;
export type SeatMatrixFormValues = z.infer<typeof seatMatrixSchema>;

