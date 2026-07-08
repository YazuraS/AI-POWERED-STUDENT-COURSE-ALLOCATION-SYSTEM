"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, Pencil, Plus, Search, Trash2, Users } from "lucide-react";
import * as React from "react";
import { PageHeader } from "@/components/page-header";
import { StudentForm } from "@/components/students/student-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import {
  categories,
  createStudent,
  deleteStudent,
  listStudents,
  type Student,
  type StudentCategory,
  type StudentPayload,
  updateStudent
} from "@/lib/students";

const pageSize = 6;

export function StudentManagement() {
  const queryClient = useQueryClient();
  const [searchInput, setSearchInput] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [category, setCategory] = React.useState<StudentCategory | "ALL">("ALL");
  const [page, setPage] = React.useState(1);
  const [editingStudent, setEditingStudent] = React.useState<Student | null>(null);
  const [viewingStudent, setViewingStudent] = React.useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = React.useState<Student | null>(null);
  const [createOpen, setCreateOpen] = React.useState(false);

  const filters = { search, category, page, pageSize };
  const queryKey = ["students", filters];

  const studentsQuery = useQuery({
    queryKey,
    queryFn: () => listStudents(filters)
  });

  const invalidateStudents = () => queryClient.invalidateQueries({ queryKey: ["students"] });

  const createMutation = useMutation({
    mutationFn: createStudent,
    onSuccess: () => {
      setCreateOpen(false);
      invalidateStudents();
      toast({ title: "Student added", description: "The candidate profile has been created." });
    },
    onError: (error: Error) => toast({ title: "Could not add student", description: error.message })
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: StudentPayload }) => updateStudent(id, payload),
    onSuccess: () => {
      setEditingStudent(null);
      invalidateStudents();
      toast({ title: "Student updated", description: "Changes were saved successfully." });
    },
    onError: (error: Error) => toast({ title: "Could not update student", description: error.message })
  });

  const deleteMutation = useMutation({
    mutationFn: deleteStudent,
    onSuccess: () => {
      setDeletingStudent(null);
      invalidateStudents();
      toast({ title: "Student deleted", description: "The candidate profile was removed." });
    },
    onError: (error: Error) => toast({ title: "Could not delete student", description: error.message })
  });

  const data = studentsQuery.data;
  const students = data?.items ?? [];
  const totalPages = data?.total_pages ?? 1;

  function applySearch() {
    setPage(1);
    setSearch(searchInput);
  }

  return (
    <>
      <PageHeader
        title="Students"
        description="Manage candidate profiles with API-backed search, category filters, pagination, validated forms, and role-protected CRUD operations."
        icon={Users}
      />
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
                placeholder="Search by name or registration number"
              />
            </div>
            <select
              className="h-10 rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              value={category}
              onChange={(event) => {
                setPage(1);
                setCategory(event.target.value as StudentCategory | "ALL");
              }}
            >
              <option value="ALL">All Categories</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <Button variant="outline" onClick={applySearch}>Search</Button>
              <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4" />
                    Add Student
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Add Student</DialogTitle>
                    <DialogDescription>Create a new candidate record in Supabase-backed PostgreSQL through the FastAPI API.</DialogDescription>
                  </DialogHeader>
                  <StudentForm isSubmitting={createMutation.isPending} onSubmit={(payload) => createMutation.mutate(payload)} />
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {studentsQuery.isError ? (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-5 text-sm text-destructive">
              {(studentsQuery.error as Error).message}
            </div>
          ) : null}

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Registration</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Marks</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Application Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {studentsQuery.isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-28 text-center text-muted-foreground">Loading students...</TableCell>
                </TableRow>
              ) : students.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-28 text-center text-muted-foreground">No students match the current filters.</TableCell>
                </TableRow>
              ) : (
                students.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell className="font-semibold">{student.registration_number}</TableCell>
                    <TableCell>{student.name}</TableCell>
                    <TableCell>{Number(student.marks).toFixed(2)}</TableCell>
                    <TableCell><Badge variant="slate">{student.category}</Badge></TableCell>
                    <TableCell>{student.application_date}</TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" aria-label="View student" onClick={() => setViewingStudent(student)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" aria-label="Edit student" onClick={() => setEditingStudent(student)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" aria-label="Delete student" onClick={() => setDeletingStudent(student)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
        <div className="flex flex-col gap-3 border-t px-5 py-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>
            Page {data?.page ?? page} of {totalPages} - {data?.total ?? 0} total students
          </span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>
              Previous
            </Button>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)}>
              Next
            </Button>
          </div>
        </div>
      </Card>

      <Dialog open={Boolean(viewingStudent)} onOpenChange={(open) => !open && setViewingStudent(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{viewingStudent?.name}</DialogTitle>
            <DialogDescription>Candidate profile details</DialogDescription>
          </DialogHeader>
          {viewingStudent ? (
            <div className="grid gap-3 text-sm">
              <Info label="Registration" value={viewingStudent.registration_number} />
              <Info label="Marks" value={Number(viewingStudent.marks).toFixed(2)} />
              <Info label="Category" value={viewingStudent.category} />
              <Info label="Application Date" value={viewingStudent.application_date} />
              <Info label="Student ID" value={viewingStudent.id} />
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(editingStudent)} onOpenChange={(open) => !open && setEditingStudent(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Student</DialogTitle>
            <DialogDescription>Update candidate profile and merit data.</DialogDescription>
          </DialogHeader>
          {editingStudent ? (
            <StudentForm
              key={editingStudent.id}
              student={editingStudent}
              isSubmitting={updateMutation.isPending}
              onSubmit={(payload) => updateMutation.mutate({ id: editingStudent.id, payload })}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(deletingStudent)} onOpenChange={(open) => !open && setDeletingStudent(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete student?</DialogTitle>
            <DialogDescription>
              This removes {deletingStudent?.name} from the admission student list. Allocation records should be reviewed before deleting production data.
            </DialogDescription>
          </DialogHeader>
          <Button
            variant="destructive"
            disabled={deleteMutation.isPending || !deletingStudent}
            onClick={() => deletingStudent && deleteMutation.mutate(deletingStudent.id)}
          >
            {deleteMutation.isPending ? "Deleting..." : "Delete Student"}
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

