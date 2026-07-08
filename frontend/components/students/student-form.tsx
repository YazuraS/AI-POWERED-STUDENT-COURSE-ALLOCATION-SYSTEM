"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Student, StudentPayload } from "@/lib/students";
import { categories } from "@/lib/students";
import { type StudentFormValues, studentSchema } from "@/lib/validators/student";

type StudentFormProps = {
  student?: Student | null;
  isSubmitting?: boolean;
  onSubmit: (payload: StudentPayload) => void;
};

export function StudentForm({ student, isSubmitting, onSubmit }: StudentFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<StudentFormValues>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      registration_number: student?.registration_number ?? "",
      name: student?.name ?? "",
      marks: student ? Number(student.marks) : 0,
      category: student?.category ?? "GENERAL",
      application_date: student?.application_date ?? new Date().toISOString().slice(0, 10),
      user_id: student?.user_id ?? ""
    }
  });

  return (
    <form
      className="space-y-4"
      onSubmit={handleSubmit((values) =>
        onSubmit({
          ...values,
          user_id: values.user_id || null
        })
      )}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Registration No." error={errors.registration_number?.message}>
          <Input {...register("registration_number")} placeholder="UG26-1012" />
        </Field>
        <Field label="Student Name" error={errors.name?.message}>
          <Input {...register("name")} placeholder="Nisha Kulkarni" />
        </Field>
        <Field label="Marks" error={errors.marks?.message}>
          <Input {...register("marks")} type="number" min="0" max="100" step="0.01" />
        </Field>
        <Field label="Category" error={errors.category?.message}>
          <select
            className="flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            {...register("category")}
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Application Date" error={errors.application_date?.message}>
          <Input {...register("application_date")} type="date" />
        </Field>
        <Field label="Linked User ID" error={errors.user_id?.message}>
          <Input {...register("user_id")} placeholder="Optional UUID" />
        </Field>
      </div>
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : student ? "Update Student" : "Add Student"}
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

