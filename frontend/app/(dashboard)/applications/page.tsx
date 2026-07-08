"use client";

import { ClipboardList, Plus } from "lucide-react";
import { DataToolbar } from "@/components/data-toolbar";
import { PageHeader } from "@/components/page-header";
import { PaginationBar } from "@/components/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import { applications } from "@/lib/data";

export default function ApplicationsPage() {
  return (
    <>
      <PageHeader title="Applications" description="Review preference submissions and update priority choices before allocation lock." icon={ClipboardList} />
      <Card>
        <CardContent className="space-y-5 p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <DataToolbar placeholder="Search applications" />
            <Dialog>
              <DialogTrigger asChild>
                <Button><Plus className="h-4 w-4" /> Submit Preferences</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Submit Preferences</DialogTitle>
                  <DialogDescription>Capture ranked course preferences for a candidate.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2"><Label>Student</Label><Input defaultValue="Isha Nair" /></div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="space-y-2"><Label>Priority 1</Label><Input defaultValue="AI & Data Science" /></div>
                    <div className="space-y-2"><Label>Priority 2</Label><Input defaultValue="Computer Science" /></div>
                    <div className="space-y-2"><Label>Priority 3</Label><Input defaultValue="Cyber Security" /></div>
                  </div>
                </div>
                <Button onClick={() => toast({ title: "Preferences submitted", description: "Application is ready for allocation." })}>Save Preferences</Button>
              </DialogContent>
            </Dialog>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Application</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Priority 1</TableHead>
                <TableHead>Priority 2</TableHead>
                <TableHead>Priority 3</TableHead>
                <TableHead>Marks</TableHead>
                <TableHead>Submitted</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {applications.map((application) => (
                <TableRow key={application.id}>
                  <TableCell className="font-semibold">{application.id}</TableCell>
                  <TableCell>{application.student}</TableCell>
                  <TableCell><Badge>{application.p1}</Badge></TableCell>
                  <TableCell>{application.p2}</TableCell>
                  <TableCell>{application.p3}</TableCell>
                  <TableCell>{application.score}</TableCell>
                  <TableCell>{application.submitted}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
        <PaginationBar total={applications.length} />
      </Card>
    </>
  );
}

