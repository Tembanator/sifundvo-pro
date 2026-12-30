"use client";

import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertCircle, Clock } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

type ClassSubmissionRow = {
  id: string;
  className: string;
  stream: string;
  learners: number;
  allocations: string;
  submissions: string;
  reportState: "Ready to Print" | "Awaiting Marks" | "Incomplete Setup";
};

const INITIAL_CLASS_ROWS: ClassSubmissionRow[] = [
  {
    id: "r-1",
    className: "Form 3",
    stream: "Stream A",
    learners: 42,
    allocations: "9 / 9",
    submissions: "9 / 9",
    reportState: "Ready to Print",
  },
  {
    id: "r-2",
    className: "Form 3",
    stream: "Stream B",
    learners: 40,
    allocations: "9 / 9",
    submissions: "7 / 9",
    reportState: "Awaiting Marks",
  },
  {
    id: "r-3",
    className: "Form 2",
    stream: "Stream A",
    learners: 45,
    allocations: "6 / 9",
    submissions: "4 / 6",
    reportState: "Incomplete Setup",
  },
  {
    id: "r-4",
    className: "Form 1",
    stream: "Stream A",
    learners: 38,
    allocations: "8 / 8",
    submissions: "8 / 8",
    reportState: "Ready to Print",
  },
];

export default function ClassesDetailsContainerFocal() {
  const [classRows] = useState<ClassSubmissionRow[]>(INITIAL_CLASS_ROWS);

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          Classes, Subject Allocations &amp; Mark Submissions
        </CardTitle>
        <CardDescription>
          Track teacher subject allocations, mark submission progress, and
          report print readiness per class.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-6">Class</TableHead>
              <TableHead>
                <s className="mr-1 text-muted-foreground">Sub-groups</s>
                Stream
              </TableHead>
              <TableHead>Learners</TableHead>
              <TableHead>Subject Allocations</TableHead>
              <TableHead>Mark Submissions</TableHead>
              <TableHead>Report Status</TableHead>
              <TableHead className="pr-6 text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {classRows.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="pl-6 font-semibold">
                  {row.className}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {row.stream}
                </TableCell>
                <TableCell className="font-mono">{row.learners}</TableCell>
                <TableCell className="font-mono">{row.allocations}</TableCell>
                <TableCell className="font-mono">{row.submissions}</TableCell>
                <TableCell>
                  {row.reportState === "Ready to Print" ? (
                    <Badge variant="default" className="gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      Ready to Print
                    </Badge>
                  ) : row.reportState === "Awaiting Marks" ? (
                    <Badge variant="secondary" className="gap-1">
                      <Clock className="h-3 w-3" />
                      Awaiting Marks
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="gap-1">
                      <AlertCircle className="h-3 w-3 text-destructive" />
                      Incomplete Setup
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="pr-6 text-right">
                  <Button
                    variant="outline"
                    size="sm"
                    nativeButton={false}
                    render={<Link href="/focal/scoresheets">Scoresheets</Link>}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
