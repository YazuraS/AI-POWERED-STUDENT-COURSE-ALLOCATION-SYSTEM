"use client";

import { Activity, BarChart3, ClipboardCheck, GraduationCap, ShieldCheck, Users } from "lucide-react";
import { AllocationPieChart, AdmissionTrendChart, CategoryBarChart } from "@/components/charts";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { allocationRows, courses, reportSeries, students } from "@/lib/data";

export default function AllocationPage() {
  const totalStudents = students.length;
  const allocatedStudents = students.filter((student) => student.status === "Allocated").length;
  const unallocatedStudents = totalStudents - allocatedStudents;
  const totalCourses = courses.length;
  const seatUtilization = Math.round((courses.reduce((sum, course) => sum + course.filled, 0) / courses.reduce((sum, course) => sum + course.seats, 0)) * 100);

  const allocationBreakdown = [
    { name: "Allocated", value: allocatedStudents },
    { name: "Unallocated", value: unallocatedStudents }
  ];

  const categoryAllocationRows = reportSeries.map((item) => ({
    category: item.name,
    allocated: item.allocated,
    rejected: item.rejected,
    total: item.allocated + item.rejected
  }));

  const preferenceAllocationRows = [
    { preference: "Priority 1", allocations: allocationRows.filter((row) => row.preference === "Priority 1").length, rate: "60%" },
    { preference: "Priority 2", allocations: 0, rate: "0%" },
    { preference: "Priority 3", allocations: 0, rate: "0%" },
    { preference: "Unmatched", allocations: allocationRows.filter((row) => row.preference === "-").length, rate: "40%" }
  ];

  return (
    <>
      <PageHeader title="Allocation Dashboard" description="Track allocation throughput, seat usage, and student outcomes across course preferences and categories." icon={ShieldCheck} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total Students" value={totalStudents.toString()} helper="Applicants in the current cycle" icon={Users} />
        <StatCard label="Allocated Students" value={allocatedStudents.toString()} helper="Merit-based placements confirmed" icon={ClipboardCheck} tone="teal" />
        <StatCard label="Unallocated Students" value={unallocatedStudents.toString()} helper="Pending review or rejected" icon={Activity} tone="amber" />
        <StatCard label="Total Courses" value={totalCourses.toString()} helper="Active choices available" icon={GraduationCap} tone="slate" />
        <StatCard label="Seat Utilization" value={`${seatUtilization}%`} helper="Overall capacity occupancy" icon={BarChart3} tone="rose" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <Card>
          <CardHeader>
            <CardTitle>Allocation Status</CardTitle>
            <CardDescription>Share of students allocated versus still pending or rejected.</CardDescription>
          </CardHeader>
          <CardContent>
            <AllocationPieChart data={allocationBreakdown} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Category Allocation</CardTitle>
            <CardDescription>Allocated and rejected students by reservation category.</CardDescription>
          </CardHeader>
          <CardContent>
            <CategoryBarChart data={reportSeries.map((item) => ({ name: item.name, allocated: item.allocated, rejected: item.rejected }))} />
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <CardHeader>
            <CardTitle>Admission Trend</CardTitle>
            <CardDescription>Applications received versus allocations completed over time.</CardDescription>
          </CardHeader>
          <CardContent>
            <AdmissionTrendChart data={reportSeries.map((item) => ({ day: item.name, applications: item.allocated + item.rejected }))} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Recent Allocations</CardTitle>
            <CardDescription>Latest allocation outcomes from the current run.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allocationRows.slice(0, 5).map((row) => (
                  <TableRow key={row.student}>
                    <TableCell className="font-medium">{row.student}</TableCell>
                    <TableCell>{row.allocated}</TableCell>
                    <TableCell>
                      <Badge variant={row.status === "Allocated" ? "default" : row.status === "Waitlisted" ? "amber" : "rose"}>{row.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Failed Allocations</CardTitle>
            <CardDescription>Students that remain waitlisted or rejected after the latest pass.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Reason</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allocationRows.filter((row) => row.status !== "Allocated").map((row) => (
                  <TableRow key={row.student}>
                    <TableCell className="font-medium">{row.student}</TableCell>
                    <TableCell>{row.category}</TableCell>
                    <TableCell>{row.status}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Category Allocation</CardTitle>
            <CardDescription>Volume of allocations and rejections by reservation category.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Category</TableHead>
                  <TableHead>Allocated</TableHead>
                  <TableHead>Rejected</TableHead>
                  <TableHead>Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categoryAllocationRows.map((row) => (
                  <TableRow key={row.category}>
                    <TableCell className="font-medium">{row.category}</TableCell>
                    <TableCell>{row.allocated}</TableCell>
                    <TableCell>{row.rejected}</TableCell>
                    <TableCell>{row.total}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-1">
        <Card>
          <CardHeader>
            <CardTitle>Preference Allocation</CardTitle>
            <CardDescription>How the current allocation run aligns with student preference order.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Preference</TableHead>
                  <TableHead>Allocations</TableHead>
                  <TableHead>Share</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {preferenceAllocationRows.map((row) => (
                  <TableRow key={row.preference}>
                    <TableCell className="font-medium">{row.preference}</TableCell>
                    <TableCell>{row.allocations}</TableCell>
                    <TableCell>{row.rate}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

