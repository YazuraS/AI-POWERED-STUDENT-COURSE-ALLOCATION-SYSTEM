import { apiRequest } from "@/lib/api";

export const categories = ["GENERAL", "OBC", "SC", "ST"] as const;

export type StudentCategory = (typeof categories)[number];

export type Student = {
  id: string;
  user_id: string | null;
  registration_number: string;
  name: string;
  marks: string;
  category: StudentCategory;
  application_date: string;
};

export type StudentListResponse = {
  items: Student[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
};

export type StudentPayload = {
  registration_number: string;
  name: string;
  marks: number;
  category: StudentCategory;
  application_date: string;
  user_id?: string | null;
};

export type StudentFilters = {
  search: string;
  category: StudentCategory | "ALL";
  page: number;
  pageSize: number;
};

export function listStudents(filters: StudentFilters) {
  const params = new URLSearchParams({
    page: String(filters.page),
    page_size: String(filters.pageSize)
  });

  if (filters.search.trim()) {
    params.set("search", filters.search.trim());
  }

  if (filters.category !== "ALL") {
    params.set("category", filters.category);
  }

  return apiRequest<StudentListResponse>(`/students/?${params.toString()}`);
}

export function createStudent(payload: StudentPayload) {
  return apiRequest<Student>("/students/", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function updateStudent(studentId: string, payload: StudentPayload) {
  return apiRequest<Student>(`/students/${studentId}`, {
    method: "PUT",
    body: JSON.stringify(payload)
  });
}

export function deleteStudent(studentId: string) {
  return apiRequest<{ message: string }>(`/students/${studentId}`, {
    method: "DELETE"
  });
}

