import { Badge } from "@/components/ui/badge";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";
import IDCard from "../../components/IDCard";
import {
  useAttendance,
  useCourses,
  useFees,
  useGrades,
  useStudents,
  useTimetable,
} from "../../hooks/useQueries";

const statusColors: Record<string, string> = {
  Present: "bg-emerald-100 text-emerald-700",
  Absent: "bg-red-100 text-red-700",
  Late: "bg-amber-100 text-amber-700",
};

const statusBadge: Record<string, string> = {
  paid: "bg-emerald-100 text-emerald-700",
  pending: "bg-amber-100 text-amber-700",
  overdue: "bg-red-100 text-red-700",
};

function letterColor(g: string) {
  if (g.startsWith("A")) return "bg-emerald-100 text-emerald-700";
  if (g.startsWith("B")) return "bg-blue-100 text-blue-700";
  if (g.startsWith("C")) return "bg-amber-100 text-amber-700";
  return "bg-red-100 text-red-700";
}

export default function ParentDashboard() {
  const { data: students } = useStudents();
  const { data: grades } = useGrades();
  const { data: attendance } = useAttendance();
  const { data: fees } = useFees();
  const { data: courses } = useCourses();
  const { data: timetable } = useTimetable();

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

  return (
    <div className="space-y-4" data-ocid="parent.page">
      <Card className="rounded-xl border border-border shadow-xs">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Parent Portal — Select Your Child
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="max-w-xs">
            <Select
              value={selectedStudentId}
              onValueChange={setSelectedStudentId}
            >
              <SelectTrigger data-ocid="parent.student.select">
                <SelectValue placeholder="Select a student" />
              </SelectTrigger>
              <SelectContent>
                {(students ?? []).map((s) => (
                  <SelectItem key={String(s.id)} value={String(s.id)}>
                    {s.name} — Grade {s.grade}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {student ? (
        <>
          {/* Student summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Grade Level", value: `Grade ${student.grade}` },
              { label: "Class", value: `Class ${student.classSection}` },
              { label: "Grades", value: studentGrades.length },
              { label: "Attendance", value: studentAttendance.length },
            ].map(({ label, value }) => (
              <Card
                key={label}
                className="rounded-xl border border-border shadow-xs"
              >
                <CardContent className="p-4">
                  <p className="text-xl font-bold">{value}</p>
                  <p className="text-xs text-muted-foreground mt-1">{label}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Tabs defaultValue="grades" data-ocid="parent.tab">
            <TabsList className="w-full md:w-auto">
              <TabsTrigger value="grades" data-ocid="parent.grades.tab">
                Grades
              </TabsTrigger>
              <TabsTrigger value="attendance" data-ocid="parent.attendance.tab">
                Attendance
              </TabsTrigger>
              <TabsTrigger value="fees" data-ocid="parent.fees.tab">
                Fees
              </TabsTrigger>
              <TabsTrigger value="id-card" data-ocid="parent.idcard.tab">
                ID Card
              </TabsTrigger>
              <TabsTrigger value="schedule" data-ocid="parent.schedule.tab">
                Schedule
              </TabsTrigger>
            </TabsList>

            <TabsContent value="grades">
              <Card className="rounded-xl border border-border shadow-xs">
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Course</TableHead>
                        <TableHead>Score</TableHead>
                        <TableHead>Grade</TableHead>
                        <TableHead>Remarks</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {studentGrades.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={5}
                            className="text-center text-muted-foreground py-8"
                            data-ocid="parent.grades.empty_state"
                          >
                            No grades yet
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
                              data-ocid={`parent.grades.item.${i + 1}`}
                            >
                              <TableCell>
                                {course?.title ?? `#${String(g.courseId)}`}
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
                              <TableCell className="text-sm text-muted-foreground">
                                {g.remarks}
                              </TableCell>
                              <TableCell>{g.gradedAt}</TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="attendance">
              <Card className="rounded-xl border border-border shadow-xs">
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {studentAttendance.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={2}
                            className="text-center text-muted-foreground py-8"
                            data-ocid="parent.attendance.empty_state"
                          >
                            No records
                          </TableCell>
                        </TableRow>
                      ) : (
                        studentAttendance.map((a, i) => (
                          <TableRow
                            key={String(a.attendanceId)}
                            data-ocid={`parent.attendance.item.${i + 1}`}
                          >
                            <TableCell>{a.classDate}</TableCell>
                            <TableCell>
                              <Badge
                                variant="secondary"
                                className={statusColors[a.status] ?? ""}
                              >
                                {a.status}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="fees">
              <Card className="rounded-xl border border-border shadow-xs">
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Type</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Due Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {studentFees.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={4}
                            className="text-center text-muted-foreground py-8"
                            data-ocid="parent.fees.empty_state"
                          >
                            No fees
                          </TableCell>
                        </TableRow>
                      ) : (
                        studentFees.map((f, i) => (
                          <TableRow
                            key={String(f.feeId)}
                            data-ocid={`parent.fees.item.${i + 1}`}
                          >
                            <TableCell>{f.feeType}</TableCell>
                            <TableCell>₹{f.amount.toLocaleString()}</TableCell>
                            <TableCell>
                              <Badge
                                variant="secondary"
                                className={statusBadge[f.status] ?? ""}
                              >
                                {f.status}
                              </Badge>
                            </TableCell>
                            <TableCell>{f.dueDate}</TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="schedule">
              <Card className="rounded-xl border border-border shadow-xs">
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Day</TableHead>
                        <TableHead>Course</TableHead>
                        <TableHead>Time</TableHead>
                        <TableHead>Room</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(timetable ?? []).length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={4}
                            className="text-center text-muted-foreground py-8"
                            data-ocid="parent.schedule.empty_state"
                          >
                            No schedule
                          </TableCell>
                        </TableRow>
                      ) : (
                        (timetable ?? []).map((t, i) => {
                          const course = courses?.find(
                            (c) => c.courseId === t.courseId,
                          );
                          return (
                            <TableRow
                              key={String(t.entryId)}
                              data-ocid={`parent.schedule.item.${i + 1}`}
                            >
                              <TableCell>{t.dayOfWeek}</TableCell>
                              <TableCell>
                                {course?.title ?? `#${String(t.courseId)}`}
                              </TableCell>
                              <TableCell>
                                {t.startTime} – {t.endTime}
                              </TableCell>
                              <TableCell>{t.room}</TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="id-card" className="mt-4">
              <div className="flex flex-col items-center gap-4">
                <IDCard
                  printId="parent-id-card"
                  data={{
                    type: "parent",
                    id: "P-0001",
                    name: student ? `Parent of ${student.name}` : "Parent",
                    subInfo: student
                      ? `Ward: ${student.name} · Grade ${student.grade}`
                      : "Parent",
                    rollNo: "P-0001",
                  }}
                />
              </div>
            </TabsContent>
          </Tabs>
        </>
      ) : (
        <div
          className="text-center text-muted-foreground py-16"
          data-ocid="parent.empty_state"
        >
          Select a student above to view their information.
        </div>
      )}
    </div>
  );
}
