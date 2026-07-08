import { Activity, ClipboardCheck, GraduationCap, LibraryBig, Users } from "lucide-react";
import { AdmissionTrendChart, CategoryBarChart } from "@/components/charts";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { allocationRows, courses } from "@/lib/data";

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Admission Dashboard"
        description="Live operational view of applications, course capacity, reservation utilization, and allocation outcomes for the 2026 technical admissions cycle."
        icon={GraduationCap}
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Applications" value="542" helper="+31 since yesterday" icon={Users} />
        <StatCard label="Seats Filled" value="525" helper="92.4% utilization" icon={ClipboardCheck} tone="amber" />
        <StatCard label="Active Courses" value="24" helper="6 high-demand branches" icon={LibraryBig} tone="slate" />
        <StatCard label="Pending Review" value="17" helper="Needs officer action" icon={Activity} tone="rose" />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle>Admission Momentum</CardTitle>
            <CardDescription>Applications received against allocation progress</CardDescription>
          </CardHeader>
          <CardContent>
            <AdmissionTrendChart data={[{ day: "Jul 01", applications: 184 }, { day: "Jul 02", applications: 286 }, { day: "Jul 03", applications: 392 }, { day: "Jul 04", applications: 448 }, { day: "Jul 05", applications: 510 }, { day: "Jul 06", applications: 534 }, { day: "Jul 07", applications: 542 }]} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Reservation Outcome</CardTitle>
            <CardDescription>Allocated and rejected students by category</CardDescription>
          </CardHeader>
          <CardContent>
            <CategoryBarChart data={[{ name: "General", allocated: 228, rejected: 18 }, { name: "OBC", allocated: 147, rejected: 11 }, { name: "SC", allocated: 92, rejected: 9 }, { name: "ST", allocated: 58, rejected: 7 }]} />
          </CardContent>
        </Card>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>High Demand Courses</CardTitle>
            <CardDescription>Current seat pressure and cutoff movement</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Course</TableHead>
                  <TableHead>Filled</TableHead>
                  <TableHead>Cutoff</TableHead>
                  <TableHead>Demand</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {courses.slice(0, 5).map((course) => (
                  <TableRow key={course.id}>
                    <TableCell className="font-medium">{course.name}</TableCell>
                    <TableCell>{course.filled}/{course.seats}</TableCell>
                    <TableCell>{course.cutoff}</TableCell>
                    <TableCell>
                      <Badge variant={course.demand === "Critical" ? "rose" : course.demand === "High" ? "amber" : "default"}>
                        {course.demand}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Latest Allocation Results</CardTitle>
            <CardDescription>Most recent deterministic engine decisions</CardDescription>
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
                {allocationRows.map((row) => (
                  <TableRow key={row.student}>
                    <TableCell className="font-medium">{row.student}</TableCell>
                    <TableCell>{row.allocated}</TableCell>
                    <TableCell>
                      <Badge variant={row.status === "Allocated" ? "default" : row.status === "Waitlisted" ? "amber" : "rose"}>
                        {row.status}
                      </Badge>
                    </TableCell>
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

