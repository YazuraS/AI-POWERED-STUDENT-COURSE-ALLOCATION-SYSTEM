"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BarChart3, Eye, LibraryBig, Pencil, Plus, Search, TableProperties, Trash2 } from "lucide-react";
import * as React from "react";
import { CourseForm } from "@/components/courses/course-form";
import { SeatMatrixForm } from "@/components/courses/seat-matrix-form";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import {
  createCourse,
  createSeatMatrix,
  deleteCourse,
  listCourses,
  type Course,
  type CoursePayload,
  type SeatMatrixPayload,
  updateCourse,
  updateSeatMatrix
} from "@/lib/courses";

const pageSize = 6;

export function CourseManagement() {
  const queryClient = useQueryClient();
  const [searchInput, setSearchInput] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const [page, setPage] = React.useState(1);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [editingCourse, setEditingCourse] = React.useState<Course | null>(null);
  const [viewingCourse, setViewingCourse] = React.useState<Course | null>(null);
  const [matrixCourse, setMatrixCourse] = React.useState<Course | null>(null);
  const [deletingCourse, setDeletingCourse] = React.useState<Course | null>(null);

  const filters = { search, status, page, pageSize };
  const coursesQuery = useQuery({
    queryKey: ["courses", filters],
    queryFn: () => listCourses(filters)
  });

  const invalidateCourses = () => queryClient.invalidateQueries({ queryKey: ["courses"] });

  const createMutation = useMutation({
    mutationFn: createCourse,
    onSuccess: () => {
      setCreateOpen(false);
      invalidateCourses();
      toast({ title: "Course added", description: "The course is ready for seat matrix setup." });
    },
    onError: (error: Error) => toast({ title: "Could not add course", description: error.message })
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: CoursePayload }) => updateCourse(id, payload),
    onSuccess: () => {
      setEditingCourse(null);
      invalidateCourses();
      toast({ title: "Course updated", description: "Course details were saved." });
    },
    onError: (error: Error) => toast({ title: "Could not update course", description: error.message })
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCourse,
    onSuccess: () => {
      setDeletingCourse(null);
      invalidateCourses();
      toast({ title: "Course deleted", description: "The course was removed." });
    },
    onError: (error: Error) => toast({ title: "Could not delete course", description: error.message })
  });

  const matrixMutation = useMutation({
    mutationFn: ({ course, payload }: { course: Course; payload: SeatMatrixPayload }) =>
      course.seat_matrix_id
        ? updateSeatMatrix(course.seat_matrix_id, {
            general_seats: payload.general_seats,
            obc_seats: payload.obc_seats,
            sc_seats: payload.sc_seats,
            st_seats: payload.st_seats
          })
        : createSeatMatrix(payload),
    onSuccess: () => {
      setMatrixCourse(null);
      invalidateCourses();
      toast({ title: "Seat matrix saved", description: "Reserved and available seats were updated." });
    },
    onError: (error: Error) => toast({ title: "Could not save seat matrix", description: error.message })
  });

  const data = coursesQuery.data;
  const courses = data?.items ?? [];
  const totalPages = data?.total_pages ?? 1;
  const totals = courses.reduce(
    (acc, course) => ({
      seats: acc.seats + course.total_seats,
      available: acc.available + course.available_seats,
      allocated: acc.allocated + course.allocated_seats,
      active: acc.active + (course.is_active ? 1 : 0)
    }),
    { seats: 0, available: 0, allocated: 0, active: 0 }
  );

  function applySearch() {
    setPage(1);
    setSearch(searchInput);
  }

  return (
    <>
      <PageHeader
        title="Courses"
        description="Manage programs, total seats, active status, reservation matrix, available seats, reserved seats, and course-level allocation statistics."
        icon={LibraryBig}
      />
      <div className="mb-6 grid gap-4 md:grid-cols-4">
        <StatCard label="Active Courses" value={String(totals.active)} helper={`${data?.total ?? 0} total records`} icon={LibraryBig} />
        <StatCard label="Total Seats" value={String(totals.seats)} helper="Across current page" icon={TableProperties} tone="slate" />
        <StatCard label="Available Seats" value={String(totals.available)} helper="Remaining reserved seats" icon={BarChart3} tone="amber" />
        <StatCard label="Allocated Seats" value={String(totals.allocated)} helper="Consumed by allocation" icon={BarChart3} tone="teal" />
      </div>

      <Card>
        <CardContent className="space-y-5 p-5">
          <div className="grid gap-3 xl:grid-cols-[1fr_auto_auto]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-9"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") applySearch();
                }}
                placeholder="Search courses"
              />
            </div>
            <select
              className="h-10 rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              value={status}
              onChange={(event) => {
                setPage(1);
                setStatus(event.target.value as "ALL" | "ACTIVE" | "INACTIVE");
              }}
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
            <div className="flex gap-2">
              <Button variant="outline" onClick={applySearch}>Search</Button>
              <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                <DialogTrigger asChild>
                  <Button><Plus className="h-4 w-4" /> Add Course</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Course</DialogTitle>
                    <DialogDescription>Create a course record in Supabase-backed PostgreSQL through FastAPI.</DialogDescription>
                  </DialogHeader>
                  <CourseForm isSubmitting={createMutation.isPending} onSubmit={(payload) => createMutation.mutate(payload)} />
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {coursesQuery.isError ? (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-5 text-sm text-destructive">
              {(coursesQuery.error as Error).message}
            </div>
          ) : null}

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Reserved</TableHead>
                <TableHead>Available</TableHead>
                <TableHead>Allocated</TableHead>
                <TableHead>Utilization</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {coursesQuery.isLoading ? (
                <TableRow><TableCell colSpan={8} className="h-28 text-center text-muted-foreground">Loading courses...</TableCell></TableRow>
              ) : courses.length === 0 ? (
                <TableRow><TableCell colSpan={8} className="h-28 text-center text-muted-foreground">No courses match the current filters.</TableCell></TableRow>
              ) : (
                courses.map((course) => (
                  <TableRow key={course.id}>
                    <TableCell className="font-semibold">{course.name}</TableCell>
                    <TableCell>{course.total_seats}</TableCell>
                    <TableCell>{course.reserved_seats}</TableCell>
                    <TableCell>{course.available_seats}</TableCell>
                    <TableCell>{course.allocated_seats}</TableCell>
                    <TableCell>{course.utilization_percentage}%</TableCell>
                    <TableCell><Badge variant={course.is_active ? "default" : "slate"}>{course.is_active ? "Active" : "Inactive"}</Badge></TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" aria-label="View course" onClick={() => setViewingCourse(course)}><Eye className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" aria-label="Edit course" onClick={() => setEditingCourse(course)}><Pencil className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" aria-label="Seat matrix" onClick={() => setMatrixCourse(course)}><TableProperties className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" aria-label="Delete course" onClick={() => setDeletingCourse(course)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
        <div className="flex flex-col gap-3 border-t px-5 py-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>Page {data?.page ?? page} of {totalPages} - {data?.total ?? 0} total courses</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>Previous</Button>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)}>Next</Button>
          </div>
        </div>
      </Card>

      <Dialog open={Boolean(viewingCourse)} onOpenChange={(open) => !open && setViewingCourse(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{viewingCourse?.name}</DialogTitle><DialogDescription>Course statistics and reservation matrix</DialogDescription></DialogHeader>
          {viewingCourse ? (
            <div className="grid gap-3 text-sm">
              <Info label="Total Seats" value={String(viewingCourse.total_seats)} />
              <Info label="General / OBC / SC / ST" value={`${viewingCourse.general_seats} / ${viewingCourse.obc_seats} / ${viewingCourse.sc_seats} / ${viewingCourse.st_seats}`} />
              <Info label="Available Seats" value={String(viewingCourse.available_seats)} />
              <Info label="Allocated Seats" value={String(viewingCourse.allocated_seats)} />
              <Info label="Utilization" value={`${viewingCourse.utilization_percentage}%`} />
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(editingCourse)} onOpenChange={(open) => !open && setEditingCourse(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Course</DialogTitle><DialogDescription>Update course details and total capacity.</DialogDescription></DialogHeader>
          {editingCourse ? (
            <CourseForm
              key={editingCourse.id}
              course={editingCourse}
              isSubmitting={updateMutation.isPending}
              onSubmit={(payload) => updateMutation.mutate({ id: editingCourse.id, payload })}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(matrixCourse)} onOpenChange={(open) => !open && setMatrixCourse(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>Seat Matrix</DialogTitle><DialogDescription>Configure reserved seats by category for {matrixCourse?.name}.</DialogDescription></DialogHeader>
          {matrixCourse ? (
            <SeatMatrixForm
              key={matrixCourse.id}
              course={matrixCourse}
              isSubmitting={matrixMutation.isPending}
              onSubmit={(payload) => matrixMutation.mutate({ course: matrixCourse, payload })}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(deletingCourse)} onOpenChange={(open) => !open && setDeletingCourse(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete course?</DialogTitle><DialogDescription>This removes {deletingCourse?.name}. Existing applications or allocations may block deletion in production.</DialogDescription></DialogHeader>
          <Button variant="destructive" disabled={deleteMutation.isPending || !deletingCourse} onClick={() => deletingCourse && deleteMutation.mutate(deletingCourse.id)}>
            {deleteMutation.isPending ? "Deleting..." : "Delete Course"}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-md bg-muted px-3 py-2">
      <span className="text-muted-foreground">{label}</span>
      <span className="break-all font-medium">{value}</span>
    </div>
  );
}

