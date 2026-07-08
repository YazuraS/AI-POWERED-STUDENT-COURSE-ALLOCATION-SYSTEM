"use client";

import { Save, TableProperties } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import { seatMatrix } from "@/lib/data";

export default function SeatMatrixPage() {
  return (
    <>
      <PageHeader title="Seat Matrix" description="Configure category-wise reservation seats for each course before running allocation." icon={TableProperties} />
      <Card>
        <CardHeader>
          <CardTitle>Reservation Capacity</CardTitle>
          <CardDescription>Totals are validated against course capacity before publication.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course</TableHead>
                <TableHead>General</TableHead>
                <TableHead>OBC</TableHead>
                <TableHead>SC</TableHead>
                <TableHead>ST</TableHead>
                <TableHead>Used</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {seatMatrix.map((row) => {
                const total = row.general + row.obc + row.sc + row.st;
                return (
                  <TableRow key={row.course}>
                    <TableCell className="font-semibold">{row.course}</TableCell>
                    <TableCell><Input className="w-20" defaultValue={row.general} /></TableCell>
                    <TableCell><Input className="w-20" defaultValue={row.obc} /></TableCell>
                    <TableCell><Input className="w-20" defaultValue={row.sc} /></TableCell>
                    <TableCell><Input className="w-20" defaultValue={row.st} /></TableCell>
                    <TableCell>{row.used}/{total}</TableCell>
                    <TableCell><Badge variant={row.used >= total ? "rose" : "default"}>{row.used >= total ? "Full" : "Open"}</Badge></TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          <div className="mt-5 flex justify-end">
            <Button onClick={() => toast({ title: "Seat matrix updated", description: "Reservation capacities are ready for allocation." })}>
              <Save className="h-4 w-4" />
              Save Matrix
            </Button>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
