import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BookMarked,
  BookOpen,
  ClipboardList,
  CreditCard,
  GraduationCap,
  Library,
  Star,
  Users,
} from "lucide-react";
import {
  useBorrowRecords,
  useCourses,
  useDashboardStats,
  useExams,
  useFees,
  useGrades,
  useStudents,
} from "../../hooks/useQueries";

const kpiConfig = [
  {
    key: "totalStudents",
    label: "Total Students",
    icon: Users,
    color: "text-blue-500",
    bg: "bg-blue-50",
  },
  {
    key: "totalTeachers",
    label: "Total Teachers",
    icon: GraduationCap,
    color: "text-emerald-500",
    bg: "bg-emerald-50",
  },
  {
    key: "totalBooks",
    label: "Total Books",
    icon: BookOpen,
    color: "text-violet-500",
    bg: "bg-violet-50",
  },
  {
    key: "totalCourses",
    label: "Total Courses",
    icon: BookMarked,
    color: "text-amber-500",
    bg: "bg-amber-50",
  },
  {
    key: "activeBorrows",
    label: "Active Borrows",
    icon: Library,
    color: "text-rose-500",
    bg: "bg-rose-50",
  },
];

function letterColor(grade: string) {
  if (grade.startsWith("A")) return "bg-emerald-100 text-emerald-700";
  if (grade.startsWith("B")) return "bg-blue-100 text-blue-700";
  if (grade.startsWith("C")) return "bg-amber-100 text-amber-700";
  return "bg-red-100 text-red-700";
}

export default function AdminDashboard() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: students, isLoading: studentsLoading } = useStudents();
  const { data: grades, isLoading: gradesLoading } = useGrades();
  const { data: exams, isLoading: examsLoading } = useExams();
  const { data: fees } = useFees();
  const { data: courses } = useCourses();
  const { data: borrows, isLoading: borrowsLoading } = useBorrowRecords();

  const totalFeesCollected =
    fees
      ?.filter((f) => f.status === "paid")
      .reduce((s, f) => s + f.amount, 0) ?? 0;
  const pendingFees =
    fees
      ?.filter((f) => f.status !== "paid")
      .reduce((s, f) => s + f.amount, 0) ?? 0;
  const today = new Date().toISOString().split("T")[0];
  const upcomingExams =
    exams?.filter((e) => e.examDate >= today).slice(0, 5) ?? [];

  return (
    <div className="space-y-6" data-ocid="dashboard.page">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {kpiConfig.map(({ key, label, icon: Icon, color, bg }) => (
          <Card key={key} className="rounded-xl border border-border shadow-xs">
            <CardContent className="p-4 md:p-5">
              <div className="flex items-start justify-between">
                <div>
                  {statsLoading ? (
                    <Skeleton className="h-8 w-16 mb-1" />
                  ) : (
                    <p className="text-2xl md:text-3xl font-bold text-foreground">
                      {stats ? String(stats[key as keyof typeof stats]) : "0"}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">{label}</p>
                </div>
                <div className={`p-2.5 rounded-lg ${bg}`}>
                  <Icon size={18} className={color} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Fee Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="rounded-xl border border-border shadow-xs">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-emerald-50">
              <CreditCard size={20} className="text-emerald-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                ₹{totalFeesCollected.toLocaleString()}
              </p>
              <p className="text-sm text-muted-foreground">
                Total Fees Collected
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-xl border border-border shadow-xs">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-amber-50">
              <CreditCard size={20} className="text-amber-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                ₹{pendingFees.toLocaleString()}
              </p>
              <p className="text-sm text-muted-foreground">
                Fees Pending / Overdue
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Grades */}
        <Card className="rounded-xl border border-border shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Star size={16} className="text-amber-500" /> Recent Grades
            </CardTitle>
            <Badge variant="secondary">{grades?.length ?? 0} total</Badge>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Grade</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody data-ocid="dashboard.grades.table">
                {gradesLoading ? (
                  <TableRow>
                    <TableCell colSpan={4}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  </TableRow>
                ) : grades?.length === 0 ? (
                  <TableRow data-ocid="dashboard.grades.empty_state">
                    <TableCell
                      colSpan={4}
                      className="text-center text-muted-foreground py-6"
                    >
                      No grades yet
                    </TableCell>
                  </TableRow>
                ) : (
                  grades?.slice(0, 5).map((g, i) => {
                    const student = students?.find((s) => s.id === g.studentId);
                    const course = courses?.find(
                      (c) => c.courseId === g.courseId,
                    );
                    return (
                      <TableRow
                        key={String(g.gradeId)}
                        data-ocid={`dashboard.grades.item.${i + 1}`}
                      >
                        <TableCell className="font-medium">
                          {student?.name ?? `#${String(g.studentId)}`}
                        </TableCell>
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
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Upcoming Exams */}
        <Card className="rounded-xl border border-border shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <ClipboardList size={16} className="text-blue-500" /> Upcoming
              Exams
            </CardTitle>
            <Badge variant="secondary">{upcomingExams.length} upcoming</Badge>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Exam</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Venue</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody data-ocid="dashboard.exams.table">
                {examsLoading ? (
                  <TableRow>
                    <TableCell colSpan={4}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  </TableRow>
                ) : upcomingExams.length === 0 ? (
                  <TableRow data-ocid="dashboard.exams.empty_state">
                    <TableCell
                      colSpan={4}
                      className="text-center text-muted-foreground py-6"
                    >
                      No upcoming exams
                    </TableCell>
                  </TableRow>
                ) : (
                  upcomingExams.map((e, i) => {
                    const course = courses?.find(
                      (c) => c.courseId === e.courseId,
                    );
                    return (
                      <TableRow
                        key={String(e.examId)}
                        data-ocid={`dashboard.exams.item.${i + 1}`}
                      >
                        <TableCell className="font-medium">{e.title}</TableCell>
                        <TableCell>
                          {course?.title ?? `#${String(e.courseId)}`}
                        </TableCell>
                        <TableCell>{e.examDate}</TableCell>
                        <TableCell>{e.venue}</TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Students */}
        <Card className="rounded-xl border border-border shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base font-semibold">
              Recent Students
            </CardTitle>
            <Badge variant="secondary">{students?.length ?? 0} total</Badge>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead>Class</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody data-ocid="dashboard.students.table">
                {studentsLoading ? (
                  <TableRow>
                    <TableCell colSpan={3}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  </TableRow>
                ) : students?.length === 0 ? (
                  <TableRow data-ocid="dashboard.students.empty_state">
                    <TableCell
                      colSpan={3}
                      className="text-center text-muted-foreground py-6"
                    >
                      No students yet
                    </TableCell>
                  </TableRow>
                ) : (
                  students?.slice(0, 5).map((s, i) => (
                    <TableRow
                      key={String(s.id)}
                      data-ocid={`dashboard.students.item.${i + 1}`}
                    >
                      <TableCell className="font-medium">{s.name}</TableCell>
                      <TableCell>Grade {s.grade}</TableCell>
                      <TableCell>Class {s.classSection}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Active Borrows */}
        <Card className="rounded-xl border border-border shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base font-semibold">
              Active Borrows
            </CardTitle>
            <Badge variant="secondary">
              {borrows?.filter((b) => !b.returned).length ?? 0} active
            </Badge>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Book</TableHead>
                  <TableHead>Due</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody data-ocid="dashboard.borrows.table">
                {borrowsLoading ? (
                  <TableRow>
                    <TableCell colSpan={4}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  </TableRow>
                ) : borrows?.length === 0 ? (
                  <TableRow data-ocid="dashboard.borrows.empty_state">
                    <TableCell
                      colSpan={4}
                      className="text-center text-muted-foreground py-6"
                    >
                      No borrow records
                    </TableCell>
                  </TableRow>
                ) : (
                  borrows?.slice(0, 5).map((b, i) => {
                    const student = students?.find((s) => s.id === b.studentId);
                    return (
                      <TableRow
                        key={String(b.borrowId)}
                        data-ocid={`dashboard.borrows.item.${i + 1}`}
                      >
                        <TableCell>
                          {student?.name ?? `#${String(b.studentId)}`}
                        </TableCell>
                        <TableCell>#{String(b.bookId)}</TableCell>
                        <TableCell>{b.returnDate}</TableCell>
                        <TableCell>
                          <Badge
                            variant={b.returned ? "secondary" : "default"}
                            className={
                              b.returned
                                ? ""
                                : "bg-emerald-100 text-emerald-700 hover:bg-emerald-100"
                            }
                          >
                            {b.returned ? "Returned" : "Active"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <p className="text-center text-xs text-muted-foreground py-4">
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
