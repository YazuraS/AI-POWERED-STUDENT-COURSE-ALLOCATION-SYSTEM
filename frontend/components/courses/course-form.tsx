"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Course, CoursePayload } from "@/lib/courses";
import { courseSchema, type CourseFormValues } from "@/lib/validators/course";

export function CourseForm({
  course,
  isSubmitting,
  onSubmit
}: {
  course?: Course | null;
  isSubmitting?: boolean;
  onSubmit: (payload: CoursePayload) => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<CourseFormValues>({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      name: course?.name ?? "",
      total_seats: course?.total_seats ?? 60,
      is_active: course?.is_active ?? true
    }
  });

  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
      <Field label="Course Name" error={errors.name?.message}>
        <Input {...register("name")} placeholder="Computer Science" />
      </Field>
      <Field label="Total Seats" error={errors.total_seats?.message}>
        <Input {...register("total_seats")} type="number" min="1" step="1" />
      </Field>
      <label className="flex items-center gap-3 rounded-md border bg-muted/40 px-3 py-2 text-sm font-medium">
        <input className="h-4 w-4 accent-teal-700" type="checkbox" {...register("is_active")} />
        Active for current admission cycle
      </label>
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : course ? "Update Course" : "Add Course"}
      </Button>
    </form>
  );
}

function Field({
  label,
  error,
  children
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
      {error ? <p className="text-xs font-medium text-destructive">{error}</p> : null}
    </div>
  );
}

