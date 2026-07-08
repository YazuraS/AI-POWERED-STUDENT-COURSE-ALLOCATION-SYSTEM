import { apiRequest } from "@/lib/api";

export type Course = {
  id: string;
  name: string;
  total_seats: number;
  is_active: boolean;
  seat_matrix_id: string | null;
  general_seats: number;
  obc_seats: number;
  sc_seats: number;
  st_seats: number;
  reserved_seats: number;
  available_seats: number;
  allocated_seats: number;
  utilization_percentage: number;
};

export type CoursePayload = {
  name: string;
  total_seats: number;
  is_active: boolean;
};

export type SeatMatrixPayload = {
  course_id: string;
  general_seats: number;
  obc_seats: number;
  sc_seats: number;
  st_seats: number;
};

export type SeatMatrixUpdatePayload = Omit<SeatMatrixPayload, "course_id">;

export type CourseListResponse = {
  items: Course[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
};

export type CourseFilters = {
  search: string;
  status: "ALL" | "ACTIVE" | "INACTIVE";
  page: number;
  pageSize: number;
};

export function listCourses(filters: CourseFilters) {
  const params = new URLSearchParams({
    page: String(filters.page),
    page_size: String(filters.pageSize)
  });

  if (filters.search.trim()) {
    params.set("search", filters.search.trim());
  }

  if (filters.status !== "ALL") {
    params.set("is_active", filters.status === "ACTIVE" ? "true" : "false");
  }

  return apiRequest<CourseListResponse>(`/courses/?${params.toString()}`);
}

export function createCourse(payload: CoursePayload) {
  return apiRequest<Course>("/courses/", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function updateCourse(courseId: string, payload: CoursePayload) {
  return apiRequest<Course>(`/courses/${courseId}`, {
    method: "PUT",
    body: JSON.stringify(payload)
  });
}

export function deleteCourse(courseId: string) {
  return apiRequest<{ message: string }>(`/courses/${courseId}`, {
    method: "DELETE"
  });
}

export function createSeatMatrix(payload: SeatMatrixPayload) {
  return apiRequest(`/seat-matrix/`, {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function updateSeatMatrix(seatMatrixId: string, payload: SeatMatrixUpdatePayload) {
  return apiRequest(`/seat-matrix/${seatMatrixId}`, {
    method: "PUT",
    body: JSON.stringify(payload)
  });
}

