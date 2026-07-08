"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Course, SeatMatrixPayload } from "@/lib/courses";
import { seatMatrixSchema, type SeatMatrixFormValues } from "@/lib/validators/course";

export function SeatMatrixForm({
  course,
  isSubmitting,
  onSubmit
}: {
  course: Course;
  isSubmitting?: boolean;
  onSubmit: (payload: SeatMatrixPayload) => void;
}) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm<SeatMatrixFormValues>({
    resolver: zodResolver(seatMatrixSchema),
    defaultValues: {
      course_id: course.id,
      total_seats: course.total_seats,
      general_seats: course.general_seats,
      obc_seats: course.obc_seats,
      sc_seats: course.sc_seats,
      st_seats: course.st_seats
    }
  });

  const reserved =
    Number(watch("general_seats") || 0) +
    Number(watch("obc_seats") || 0) +
    Number(watch("sc_seats") || 0) +
    Number(watch("st_seats") || 0);

  return (
    <form
      className="space-y-4"
      onSubmit={handleSubmit((values) =>
        onSubmit({
          course_id: values.course_id,
          general_seats: values.general_seats,
          obc_seats: values.obc_seats,
          sc_seats: values.sc_seats,
          st_seats: values.st_seats
        })
      )}
    >
      <input type="hidden" {...register("course_id")} />
      <input type="hidden" {...register("total_seats", { valueAsNumber: true })} />
      <div className="rounded-md bg-muted px-3 py-2 text-sm">
        Reserved seats: <span className="font-semibold">{reserved}</span> / {course.total_seats}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="General" error={errors.general_seats?.message}>
          <Input {...register("general_seats")} type="number" min="0" step="1" />
        </Field>
        <Field label="OBC" error={errors.obc_seats?.message}>
          <Input {...register("obc_seats")} type="number" min="0" step="1" />
        </Field>
        <Field label="SC" error={errors.sc_seats?.message}>
          <Input {...register("sc_seats")} type="number" min="0" step="1" />
        </Field>
        <Field label="ST" error={errors.st_seats?.message}>
          <Input {...register("st_seats")} type="number" min="0" step="1" />
        </Field>
      </div>
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : "Save Seat Matrix"}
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

