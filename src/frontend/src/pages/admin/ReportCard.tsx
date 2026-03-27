import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Printer } from "lucide-react";
import { useState } from "react";
import {
  useAttendance,
  useCourses,
  useFees,
  useGrades,
  useSchoolSettings,
  useStudents,
} from "../../hooks/useQueries";

function letterColor(g: string) {
  if (g.startsWith("A")) return "bg-emerald-100 text-emerald-700";
  if (g.startsWith("B")) return "bg-blue-100 text-blue-700";
  if (g.startsWith("C")) return "bg-amber-100 text-amber-700";
  return "bg-red-100 text-red-700";
}

function gradePoints(letter: string): number {
  const map: Record<string, number> = {
    "A+": 4.0,
    A: 4.0,
    "A-": 3.7,
    "B+": 3.3,
    B: 3.0,
    "B-": 2.7,
    "C+": 2.3,
    C: 2.0,
    "C-": 1.7,
    "D+": 1.3,
    D: 1.0,
    F: 0.0,
  };
  return map[letter] ?? 0;
}

export default function ReportCard() {
  const { data: students } = useStudents();
  const { data: grades } = useGrades();
  const { data: attendance } = useAttendance();
  const { data: fees } = useFees();
  const { data: courses } = useCourses();
  const { data: settings } = useSchoolSettings();

  const [selectedStudentId, setSelectedStudentId] = useState("");

  const student = students?.find((s) => String(s.id) === selectedStudentId);
  const studentGrades = (grades ?? []).filter(
    (g) => String(g.studentId) === selectedStudentId,
  );
  const studentAttendance = (attendance ?? []).filter(
    (a) => String(a.studentId) === selectedStudentId,
  );
  const studentFees = (fees ?? []).filter(
    (f) => String(f.studentId) === selectedStudentId,
  );

  const present = studentAttendance.filter(
    (a) => a.status === "Present",
  ).length;
  const absent = studentAttendance.filter((a) => a.status === "Absent").length;
  const late = studentAttendance.filter((a) => a.status === "Late").length;

  const gpa =
    studentGrades.length > 0
      ? (
          studentGrades.reduce((s, g) => s + gradePoints(g.letterGrade), 0) /
          studentGrades.length
        ).toFixed(2)
      : "N/A";

  const totalFees = studentFees.reduce((s, f) => s + f.amount, 0);
  const paidFees = studentFees
    .filter((f) => f.status === "paid")
    .reduce((s, f) => s + f.amount, 0);

  const schoolName = settings?.schoolName ?? "EduCore Academy";
  const academicYear =
    settings?.academicYear ?? new Date().getFullYear().toString();

  return (
    <div className="space-y-4" data-ocid="reportcard.page">
      <Card className="rounded-xl border border-border shadow-xs print:hidden">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base font-semibold">
            Report Card Generator
          </CardTitle>
          <Button
            onClick={() => window.print()}
            disabled={!student}
            data-ocid="reportcard.print.button"
          >
            <Printer size={14} className="mr-1" /> Print Report
          </Button>
        </CardHeader>
        <CardContent>
          <div className="max-w-xs">
            <Select
              value={selectedStudentId}
              onValueChange={setSelectedStudentId}
            >
              <SelectTrigger data-ocid="reportcard.student.select">
                <SelectValue placeholder="Select a student" />
              </SelectTrigger>
              <SelectContent>
                {(students ?? []).map((s) => (
                  <SelectItem key={String(s.id)} value={String(s.id)}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {student && (
        <div id="report-card-content">
          <style>
            {
              "@media print { .print:hidden { display: none !important; } body { background: white !important; } }"
            }
          </style>
          <Card className="rounded-xl border border-border shadow-xs max-w-3xl mx-auto">
            {/* Header */}
            <div className="text-center p-6 border-b border-border">
              <div className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center text-white text-2xl font-bold mx-auto mb-3">
                {schoolName[0]}
              </div>
              <h1 className="text-2xl font-bold">{schoolName}</h1>
              <p className="text-muted-foreground">
                Academic Year {academicYear}
              </p>
              <h2 className="text-lg font-semibold mt-3">
                STUDENT REPORT CARD
              </h2>
            </div>

            <CardContent className="p-6 space-y-6">
              {/* Student Info */}
              <div className="grid grid-cols-2 gap-4 bg-muted/30 rounded-xl p-4">
                <div>
                  <p className="text-xs text-muted-foreground">Student Name</p>
                  <p className="font-semibold">{student.name}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="font-medium">{student.email}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Grade Level</p>
                  <p className="font-medium">Grade {student.grade}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Class Section</p>
                  <p className="font-medium">Class {student.classSection}</p>
                </div>
              </div>

              {/* Grades */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold">Academic Performance</h3>
                  <Badge
                    variant="secondary"
                    className="bg-blue-100 text-blue-700"
                  >
                    GPA: {gpa}
                  </Badge>
                </div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Course</TableHead>
                      <TableHead>Score</TableHead>
                      <TableHead>Grade</TableHead>
                      <TableHead>Remarks</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {studentGrades.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={4}
                          className="text-center text-muted-foreground"
                        >
                          No grades recorded
                        </TableCell>
                      </TableRow>
                    ) : (
                      studentGrades.map((g, i) => {
                        const course = courses?.find(
                          (c) => c.courseId === g.courseId,
                        );
                        return (
                          <TableRow
                            key={String(g.gradeId)}
                            data-ocid={`reportcard.grade.item.${i + 1}`}
                          >
                            <TableCell>
                              {course?.title ?? `Course #${String(g.courseId)}`}
                            </TableCell>
                            <TableCell>{g.score}%</TableCell>
                            <TableCell>
                              <Badge
                                variant="secondary"
                                className={letterColor(g.letterGrade)}
                              >
                                {g.letterGrade}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-muted-foreground text-sm">
                              {g.remarks}
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Attendance */}
              <div>
                <h3 className="font-semibold mb-3">Attendance Summary</h3>
                <div className="grid grid-cols-3 gap-3">
                  <div className="text-center p-3 bg-emerald-50 rounded-xl">
                    <p className="text-2xl font-bold text-emerald-700">
                      {present}
                    </p>
                    <p className="text-xs text-emerald-600">Present</p>
                  </div>
                  <div className="text-center p-3 bg-red-50 rounded-xl">
                    <p className="text-2xl font-bold text-red-700">{absent}</p>
                    <p className="text-xs text-red-600">Absent</p>
                  </div>
                  <div className="text-center p-3 bg-amber-50 rounded-xl">
                    <p className="text-2xl font-bold text-amber-700">{late}</p>
                    <p className="text-xs text-amber-600">Late</p>
                  </div>
                </div>
              </div>

              {/* Fees */}
              <div>
                <h3 className="font-semibold mb-3">Fee Status</h3>
                <div className="bg-muted/30 rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Fees</p>
                    <p className="font-bold text-lg">
                      ${totalFees.toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Paid</p>
                    <p className="font-bold text-lg text-emerald-600">
                      ${paidFees.toLocaleString()}
                    </p>
                  </div>
                  <Badge
                    variant="secondary"
                    className={
                      paidFees >= totalFees && totalFees > 0
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-amber-100 text-amber-700"
                    }
                  >
                    {paidFees >= totalFees && totalFees > 0
                      ? "Fully Paid"
                      : "Outstanding"}
                  </Badge>
                </div>
              </div>

              <div className="text-center text-xs text-muted-foreground border-t border-border pt-4">
                Generated on {new Date().toLocaleDateString()} · {schoolName}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
