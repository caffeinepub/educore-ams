import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  BookMarked,
  BookOpen,
  CalendarCheck,
  CreditCard,
  Star,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAssignments,
  useAttendance,
  useBorrowRecords,
  useCourses,
  useExams,
  useFees,
  useGrades,
  useStudents,
  useSubmissions,
  useSubmitAssignment,
  useTimetable,
} from "../../hooks/useQueries";

// Demo: use first student (ID 1) as the logged-in student
const DEMO_STUDENT_ID = BigInt(1);

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const dayColors: Record<string, string> = {
  Monday: "bg-blue-100 text-blue-700",
  Tuesday: "bg-violet-100 text-violet-700",
  Wednesday: "bg-emerald-100 text-emerald-700",
  Thursday: "bg-amber-100 text-amber-700",
  Friday: "bg-rose-100 text-rose-700",
  Saturday: "bg-slate-100 text-slate-700",
};

function letterColor(g: string) {
  if (g.startsWith("A")) return "bg-emerald-100 text-emerald-700";
  if (g.startsWith("B")) return "bg-blue-100 text-blue-700";
  if (g.startsWith("C")) return "bg-amber-100 text-amber-700";
  return "bg-red-100 text-red-700";
}

const statusBadge: Record<string, string> = {
  paid: "bg-emerald-100 text-emerald-700",
  pending: "bg-amber-100 text-amber-700",
  overdue: "bg-red-100 text-red-700",
};

interface Props {
  defaultTab?: string;
}

export default function StudentDashboard({ defaultTab = "overview" }: Props) {
  const { data: students } = useStudents();
  const { data: grades, isLoading: gradesLoading } = useGrades();
  const { data: courses, isLoading: coursesLoading } = useCourses();
  const { data: exams, isLoading: examsLoading } = useExams();
  const { data: fees, isLoading: feesLoading } = useFees();
  const { data: attendance, isLoading: attendLoading } = useAttendance();
  const { data: borrows, isLoading: borrowsLoading } = useBorrowRecords();
  const { data: assignments } = useAssignments();
  const { data: submissions } = useSubmissions();
  const { data: timetable, isLoading: timetableLoading } = useTimetable();
  const submitMut = useSubmitAssignment();

  const [submitNotes, setSubmitNotes] = useState<Record<string, string>>({});

  const myStudent = students?.find((s) => s.id === DEMO_STUDENT_ID);
  const myGrades = grades?.filter((g) => g.studentId === DEMO_STUDENT_ID) ?? [];
  const myFees = fees?.filter((f) => f.studentId === DEMO_STUDENT_ID) ?? [];
  const myBorrows =
    borrows?.filter((b) => !b.returned && b.studentId === DEMO_STUDENT_ID) ??
    [];
  const myAttendance =
    attendance?.filter((a) => a.studentId === DEMO_STUDENT_ID) ?? [];
  const today = new Date().toISOString().split("T")[0];
  const upcomingExams = exams?.filter((e) => e.examDate >= today) ?? [];

  // Calculate GPA (simple 4-point scale)
  const gpa =
    myGrades.length > 0
      ? (
          myGrades.reduce((sum, g) => {
            const pts = g.letterGrade.startsWith("A")
              ? 4
              : g.letterGrade.startsWith("B")
                ? 3
                : g.letterGrade.startsWith("C")
                  ? 2
                  : 1;
            return sum + pts;
          }, 0) / myGrades.length
        ).toFixed(2)
      : "N/A";

  const attendRate =
    myAttendance.length > 0
      ? Math.round(
          (myAttendance.filter((a) => a.status === "Present").length /
            myAttendance.length) *
            100,
        )
      : 0;

  const sortedTimetable = [...(timetable ?? [])].sort((a, b) => {
    const di = DAYS.indexOf(a.dayOfWeek) - DAYS.indexOf(b.dayOfWeek);
    if (di !== 0) return di;
    return a.startTime.localeCompare(b.startTime);
  });

  const handleSubmitAssignment = async (assignmentId: bigint) => {
    const note = submitNotes[String(assignmentId)] ?? "";
    await submitMut.mutateAsync({
      assignmentId,
      studentId: DEMO_STUDENT_ID,
      submittedAt: today,
      note,
    });
    toast.success("Assignment submitted!");
    setSubmitNotes((p) => ({ ...p, [String(assignmentId)]: "" }));
  };

  const isSubmitted = (assignmentId: bigint) =>
    submissions?.some(
      (s) => s.assignmentId === assignmentId && s.studentId === DEMO_STUDENT_ID,
    ) ?? false;

  return (
    <div className="space-y-6" data-ocid="student_dashboard.page">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="rounded-xl border border-border shadow-xs">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50">
              <BookMarked size={18} className="text-blue-500" />
            </div>
            <div>
              {coursesLoading ? (
                <Skeleton className="h-7 w-10" />
              ) : (
                <p className="text-2xl font-bold">{courses?.length ?? 0}</p>
              )}
              <p className="text-xs text-muted-foreground">Courses</p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-xl border border-border shadow-xs">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-50">
              <Star size={18} className="text-amber-500" />
            </div>
            <div>
              {gradesLoading ? (
                <Skeleton className="h-7 w-10" />
              ) : (
                <p className="text-2xl font-bold">{gpa}</p>
              )}
              <p className="text-xs text-muted-foreground">GPA</p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-xl border border-border shadow-xs">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-50">
              <CalendarCheck size={18} className="text-emerald-500" />
            </div>
            <div>
              {attendLoading ? (
                <Skeleton className="h-7 w-10" />
              ) : (
                <p className="text-2xl font-bold">{attendRate}%</p>
              )}
              <p className="text-xs text-muted-foreground">Attendance</p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-xl border border-border shadow-xs">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-violet-50">
              <BookOpen size={18} className="text-violet-500" />
            </div>
            <div>
              {borrowsLoading ? (
                <Skeleton className="h-7 w-10" />
              ) : (
                <p className="text-2xl font-bold">{myBorrows.length}</p>
              )}
              <p className="text-xs text-muted-foreground">Books Borrowed</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {myStudent && (
        <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 border border-blue-100">
          <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
            {myStudent.name
              .split(" ")
              .map((n) => n[0])
              .join("")}
          </div>
          <div>
            <p className="font-semibold text-sm">{myStudent.name}</p>
            <p className="text-xs text-muted-foreground">
              Grade {myStudent.grade} • Class {myStudent.classSection} •{" "}
              {myStudent.email}
            </p>
          </div>
        </div>
      )}

      <Tabs defaultValue={defaultTab}>
        <TabsList className="w-full md:w-auto flex flex-wrap h-auto gap-1">
          <TabsTrigger
            value="overview"
            data-ocid="student_dashboard.overview.tab"
          >
            Overview
          </TabsTrigger>
          <TabsTrigger value="grades" data-ocid="student_dashboard.grades.tab">
            My Grades
          </TabsTrigger>
          <TabsTrigger value="exams" data-ocid="student_dashboard.exams.tab">
            Exams
          </TabsTrigger>
          <TabsTrigger value="fees" data-ocid="student_dashboard.fees.tab">
            Fees
          </TabsTrigger>
          <TabsTrigger
            value="schedule"
            data-ocid="student_dashboard.schedule.tab"
          >
            Schedule
          </TabsTrigger>
          <TabsTrigger
            value="assignments"
            data-ocid="student_dashboard.assignments.tab"
          >
            Assignments
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="rounded-xl border border-border shadow-xs">
              <CardHeader>
                <CardTitle className="text-base font-semibold">
                  Enrolled Courses
                </CardTitle>
              </CardHeader>
              <CardContent>
                {coursesLoading ? (
                  <Skeleton className="h-12 w-full" />
                ) : courses?.length === 0 ? (
                  <p
                    className="text-muted-foreground text-sm text-center py-4"
                    data-ocid="student_dashboard.courses.empty_state"
                  >
                    No courses enrolled
                  </p>
                ) : (
                  <div className="space-y-2">
                    {courses?.slice(0, 4).map((c, i) => (
                      <div
                        key={String(c.courseId)}
                        className="p-3 rounded-lg border border-border"
                        data-ocid={`student_dashboard.course.item.${i + 1}`}
                      >
                        <p className="font-medium text-sm">{c.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {c.description}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-xl border border-border shadow-xs">
              <CardHeader>
                <CardTitle className="text-base font-semibold">
                  Borrowed Books
                </CardTitle>
              </CardHeader>
              <CardContent>
                {borrowsLoading ? (
                  <Skeleton className="h-12 w-full" />
                ) : myBorrows.length === 0 ? (
                  <p
                    className="text-muted-foreground text-sm text-center py-4"
                    data-ocid="student_dashboard.borrows.empty_state"
                  >
                    No books borrowed
                  </p>
                ) : (
                  <div className="space-y-2">
                    {myBorrows.map((b, i) => (
                      <div
                        key={String(b.borrowId)}
                        className="flex items-center justify-between p-3 rounded-lg border border-border"
                        data-ocid={`student_dashboard.borrow.item.${i + 1}`}
                      >
                        <div>
                          <p className="font-medium text-sm">
                            Book #{String(b.bookId)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Borrowed {b.borrowDate}
                          </p>
                        </div>
                        <Badge
                          variant="secondary"
                          className="bg-amber-100 text-amber-700"
                        >
                          Due {b.returnDate}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card className="rounded-xl border border-border shadow-xs">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Attendance History
              </CardTitle>
            </CardHeader>
            <CardContent>
              {attendLoading ? (
                <Skeleton className="h-10 w-full" />
              ) : myAttendance.length === 0 ? (
                <p
                  className="text-muted-foreground text-sm text-center py-4"
                  data-ocid="student_dashboard.attendance.empty_state"
                >
                  No attendance records
                </p>
              ) : (
                <div className="space-y-1 max-h-48 overflow-y-auto">
                  {myAttendance.slice(0, 10).map((a, i) => (
                    <div
                      key={String(a.attendanceId)}
                      className="flex items-center justify-between py-1.5 border-b border-border last:border-0"
                      data-ocid={`student_dashboard.attendance.item.${i + 1}`}
                    >
                      <span className="text-sm">{a.classDate}</span>
                      <Badge
                        variant="secondary"
                        className={
                          a.status === "Present"
                            ? "bg-emerald-100 text-emerald-700"
                            : a.status === "Absent"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-700"
                        }
                      >
                        {a.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Grades Tab */}
        <TabsContent value="grades" className="mt-4">
          <Card className="rounded-xl border border-border shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base font-semibold">
                My Grades
              </CardTitle>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">GPA:</span>
                <Badge className="bg-blue-600 text-white hover:bg-blue-600">
                  {gpa}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {gradesLoading ? (
                <Skeleton className="h-10 w-full" />
              ) : myGrades.length === 0 ? (
                <p
                  className="text-muted-foreground text-sm text-center py-4"
                  data-ocid="student_dashboard.grades.empty_state"
                >
                  No grades recorded yet
                </p>
              ) : (
                <div className="space-y-2">
                  {myGrades.map((g, i) => {
                    const course = courses?.find(
                      (c) => c.courseId === g.courseId,
                    );
                    return (
                      <div
                        key={String(g.gradeId)}
                        className="flex items-center justify-between p-3 rounded-lg border border-border"
                        data-ocid={`student_dashboard.grade.item.${i + 1}`}
                      >
                        <div>
                          <p className="font-medium text-sm">
                            {course?.title ?? `Course #${String(g.courseId)}`}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {g.remarks} • {g.gradedAt}
                          </p>
                        </div>
                        <div className="text-right">
                          <Badge
                            variant="secondary"
                            className={letterColor(g.letterGrade)}
                          >
                            {g.letterGrade}
                          </Badge>
                          <p className="text-xs text-muted-foreground mt-1">
                            {g.score}%
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Exams Tab */}
        <TabsContent value="exams" className="mt-4">
          <Card className="rounded-xl border border-border shadow-xs">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Upcoming Exams
              </CardTitle>
            </CardHeader>
            <CardContent>
              {examsLoading ? (
                <Skeleton className="h-10 w-full" />
              ) : upcomingExams.length === 0 ? (
                <p
                  className="text-muted-foreground text-sm text-center py-4"
                  data-ocid="student_dashboard.exams.empty_state"
                >
                  No upcoming exams
                </p>
              ) : (
                <div className="space-y-2">
                  {upcomingExams.map((e, i) => {
                    const course = courses?.find(
                      (c) => c.courseId === e.courseId,
                    );
                    return (
                      <div
                        key={String(e.examId)}
                        className="flex items-center justify-between p-3 rounded-lg border border-border"
                        data-ocid={`student_dashboard.exam.item.${i + 1}`}
                      >
                        <div>
                          <p className="font-medium text-sm">{e.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {course?.title} • {e.venue}
                          </p>
                        </div>
                        <div className="text-right">
                          <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">
                            {e.examDate}
                          </Badge>
                          <p className="text-xs text-muted-foreground mt-1">
                            {String(e.totalMarks)} marks
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Fees Tab */}
        <TabsContent value="fees" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            {[
              {
                label: "Paid",
                value: myFees
                  .filter((f) => f.status === "paid")
                  .reduce((s, f) => s + f.amount, 0),
                cls: "text-emerald-600",
              },
              {
                label: "Pending",
                value: myFees
                  .filter((f) => f.status === "pending")
                  .reduce((s, f) => s + f.amount, 0),
                cls: "text-amber-600",
              },
              {
                label: "Overdue",
                value: myFees
                  .filter((f) => f.status === "overdue")
                  .reduce((s, f) => s + f.amount, 0),
                cls: "text-red-600",
              },
            ].map(({ label, value, cls }) => (
              <Card
                key={label}
                className="rounded-xl border border-border shadow-xs"
              >
                <CardContent className="p-4">
                  <p className={`text-xl font-bold ${cls}`}>
                    ₹{value.toLocaleString()}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">{label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
          <Card className="rounded-xl border border-border shadow-xs">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                My Fee Records
              </CardTitle>
            </CardHeader>
            <CardContent>
              {feesLoading ? (
                <Skeleton className="h-10 w-full" />
              ) : myFees.length === 0 ? (
                <p
                  className="text-muted-foreground text-sm text-center py-4"
                  data-ocid="student_dashboard.fees.empty_state"
                >
                  No fee records
                </p>
              ) : (
                <div className="space-y-2">
                  {myFees.map((f, i) => (
                    <div
                      key={String(f.feeId)}
                      className="flex items-center justify-between p-3 rounded-lg border border-border"
                      data-ocid={`student_dashboard.fee.item.${i + 1}`}
                    >
                      <div>
                        <p className="font-medium text-sm">{f.feeType}</p>
                        <p className="text-xs text-muted-foreground">
                          Due {f.dueDate}
                          {f.paidDate ? ` • Paid ${f.paidDate}` : ""}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-sm">
                          ₹{f.amount.toLocaleString()}
                        </p>
                        <Badge
                          variant="secondary"
                          className={statusBadge[f.status] ?? ""}
                        >
                          {f.status.charAt(0).toUpperCase() + f.status.slice(1)}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Schedule Tab */}
        <TabsContent value="schedule" className="mt-4">
          <Card className="rounded-xl border border-border shadow-xs">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                My Weekly Schedule
              </CardTitle>
            </CardHeader>
            <CardContent>
              {timetableLoading ? (
                <Skeleton className="h-10 w-full" />
              ) : sortedTimetable.length === 0 ? (
                <p
                  className="text-muted-foreground text-sm text-center py-4"
                  data-ocid="student_dashboard.schedule.empty_state"
                >
                  No schedule yet
                </p>
              ) : (
                <div className="space-y-2">
                  {sortedTimetable.map((e, i) => {
                    const course = courses?.find(
                      (c) => c.courseId === e.courseId,
                    );
                    return (
                      <div
                        key={String(e.entryId)}
                        className="flex items-center justify-between p-3 rounded-lg border border-border"
                        data-ocid={`student_dashboard.schedule.item.${i + 1}`}
                      >
                        <div className="flex items-center gap-3">
                          <Badge
                            variant="secondary"
                            className={dayColors[e.dayOfWeek] ?? ""}
                          >
                            {e.dayOfWeek}
                          </Badge>
                          <div>
                            <p className="font-medium text-sm">
                              {course?.title ?? `Course #${String(e.courseId)}`}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {e.room}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono text-sm text-muted-foreground">
                          {e.startTime} – {e.endTime}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Assignments Tab */}
        <TabsContent value="assignments" className="mt-4">
          <Card className="rounded-xl border border-border shadow-xs">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Assignments
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!assignments || assignments.length === 0 ? (
                <p
                  className="text-muted-foreground text-sm text-center py-4"
                  data-ocid="student_dashboard.assignments.empty_state"
                >
                  No assignments
                </p>
              ) : (
                <div className="space-y-4">
                  {assignments.map((a, i) => {
                    const course = courses?.find(
                      (c) => c.courseId === a.courseId,
                    );
                    const submitted = isSubmitted(a.assignmentId);
                    const noteKey = String(a.assignmentId);
                    return (
                      <div
                        key={String(a.assignmentId)}
                        className="p-4 rounded-lg border border-border"
                        data-ocid={`student_dashboard.assignment.item.${i + 1}`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div>
                            <p className="font-semibold text-sm">{a.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {course?.title} • Due {a.dueDate}
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {a.description}
                            </p>
                          </div>
                          {submitted && (
                            <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 flex-shrink-0">
                              Submitted
                            </Badge>
                          )}
                        </div>
                        {!submitted && (
                          <div className="flex gap-2 mt-2">
                            <Textarea
                              placeholder="Add a note (optional)..."
                              rows={2}
                              value={submitNotes[noteKey] ?? ""}
                              onChange={(e) =>
                                setSubmitNotes((p) => ({
                                  ...p,
                                  [noteKey]: e.target.value,
                                }))
                              }
                              className="flex-1 text-sm"
                              data-ocid={`student_dashboard.assignment_note.textarea.${i + 1}`}
                            />
                            <Button
                              size="sm"
                              className="self-end"
                              disabled={submitMut.isPending}
                              onClick={() =>
                                handleSubmitAssignment(a.assignmentId)
                              }
                              data-ocid={`student_dashboard.submit_assignment.button.${i + 1}`}
                            >
                              Submit
                            </Button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <p className="text-center text-xs text-muted-foreground py-2">
        © KgeSatna {new Date().getFullYear()}. Built with ❤️ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-foreground"
        >
          caffeine.ai
        </a>
      </p>
    </div>
  );
}
