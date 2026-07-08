"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, FileText } from "lucide-react";
import { AdmissionTrendChart, AllocationPieChart, CategoryBarChart } from "@/components/charts";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiRequest } from "@/lib/api";

interface DashboardSummary {
  summary: {
    total_students: number;
    total_allocated: number;
    total_rejected: number;
    allocation_success_rate: number;
    rejection_rate: number;
  };
  category_distribution: Array<{ category: string; total_students: number; total_allocated: number; total_rejected: number }>;
  preference_distribution: Array<{ preference: number; allocation_count: number }>;
  course_popularity: Array<{ course_name: string; allocation_count: number }>;
  top_courses: Array<{ course_name: string; allocation_count: number }>;
  seat_utilization: Array<{ course_name: string; total_seats: number; allocated_seats: number; utilization_percentage: number }>;
  daily_applications: Array<{ application_date: string; applications_count: number }>;
}

interface RejectedStudent {
  student_id: string;
  registration_number: string;
  name: string;
  category: string;
  marks: number;
}

function downloadReport(format: "csv" | "json" | "xlsx") {
  const payload = {
    exportedAt: new Date().toISOString(),
    format,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: format === "csv" ? "text/csv;charset=utf-8;" : "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `reports.${format === "xlsx" ? "xlsx" : format}`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function ReportsPage() {
  const [dashboard, setDashboard] = useState<DashboardSummary | null>(null);
  const [rejectedStudents, setRejectedStudents] = useState<RejectedStudent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [dashboardData, rejectedData] = await Promise.all([
          apiRequest<DashboardSummary>("/reports/dashboard"),
          apiRequest<{ items: RejectedStudent[] }>("/reports/rejected-students").then((payload) => payload.items),
        ]);
        setDashboard(dashboardData);
        setRejectedStudents(rejectedData);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const summary = dashboard?.summary;
  const allocationChartData = useMemo(
    () => [
      { name: "Allocated", value: summary?.total_allocated ?? 0 },
      { name: "Rejected", value: summary?.total_rejected ?? 0 },
    ],
    [summary],
  );

  const categoryChartData = useMemo(
    () => (dashboard?.category_distribution ?? []).map((item) => ({ name: item.category, allocated: item.total_allocated, rejected: item.total_rejected })),
    [dashboard],
  );

  const applicationTrendData = useMemo(
    () => (dashboard?.daily_applications ?? []).map((item) => ({ day: item.application_date, applications: item.applications_count })),
    [dashboard],
  );

  return (
    <>
      <PageHeader title="Reports" description="Live allocation, preference, utilization, and application analytics with export options." icon={FileText} action={{ label: "Export CSV", icon: Download }} />
      <div className="mb-6 flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => downloadReport("csv")}>Export CSV</Button>
        <Button variant="outline" onClick={() => downloadReport("json")}>Export JSON</Button>
        <Button variant="outline" onClick={() => downloadReport("xlsx")}>Export XLSX</Button>
      </div>
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading analytics…</p>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard label="Allocated" value={String(summary?.total_allocated ?? 0)} helper="Across all applications" icon={FileText} />
            <StatCard label="Rejected" value={String(summary?.total_rejected ?? 0)} helper="Manual review queue" icon={FileText} tone="rose" />
            <StatCard label="Success Rate" value={`${summary?.allocation_success_rate ?? 0}%`} helper="Allocation completion" icon={FileText} tone="amber" />
          </div>
          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>Allocation Success</CardTitle><CardDescription>Allocated vs rejected outcomes</CardDescription></CardHeader>
              <CardContent><AllocationPieChart data={allocationChartData} /></CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Category Distribution</CardTitle><CardDescription>Allocated and rejected counts by category</CardDescription></CardHeader>
              <CardContent><CategoryBarChart data={categoryChartData} /></CardContent>
            </Card>
          </div>
          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>Daily Applications</CardTitle><CardDescription>Applications received by day</CardDescription></CardHeader>
              <CardContent><AdmissionTrendChart data={applicationTrendData} /></CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Top Courses</CardTitle><CardDescription>Most popular allocated courses</CardDescription></CardHeader>
              <CardContent>
                <Table>
                  <TableHeader><TableRow><TableHead>Course</TableHead><TableHead>Allocations</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {(dashboard?.top_courses ?? []).map((course) => (
                      <TableRow key={course.course_name}><TableCell>{course.course_name}</TableCell><TableCell>{course.allocation_count}</TableCell></TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>Rejected Students</CardTitle><CardDescription>Students without an allocation outcome</CardDescription></CardHeader>
              <CardContent>
                <Table>
                  <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Category</TableHead><TableHead>Marks</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {rejectedStudents.map((student) => (
                      <TableRow key={student.student_id}><TableCell>{student.name}</TableCell><TableCell>{student.category}</TableCell><TableCell>{student.marks}</TableCell></TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Seat Utilization</CardTitle><CardDescription>Current seat occupancy by course</CardDescription></CardHeader>
              <CardContent>
                <Table>
                  <TableHeader><TableRow><TableHead>Course</TableHead><TableHead>Allocated</TableHead><TableHead>Utilization</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {(dashboard?.seat_utilization ?? []).map((course) => (
                      <TableRow key={course.course_name}><TableCell>{course.course_name}</TableCell><TableCell>{course.allocated_seats}/{course.total_seats}</TableCell><TableCell>{course.utilization_percentage}%</TableCell></TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </>
  );
}

