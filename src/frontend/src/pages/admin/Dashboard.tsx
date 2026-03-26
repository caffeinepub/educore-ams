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
  GraduationCap,
  Library,
  Users,
} from "lucide-react";
import {
  useBorrowRecords,
  useDashboardStats,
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

export default function AdminDashboard() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: students, isLoading: studentsLoading } = useStudents();
  const { data: borrows, isLoading: borrowsLoading } = useBorrowRecords();

  return (
    <div className="space-y-6" data-ocid="dashboard.page">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {kpiConfig.map(({ key, label, icon: Icon, color, bg }) => (
          <Card key={key} className="rounded-xl border border-border shadow-xs">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  {statsLoading ? (
                    <Skeleton className="h-8 w-16 mb-1" />
                  ) : (
                    <p className="text-3xl font-bold text-foreground">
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Students Table */}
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

        {/* Borrow Records */}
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
                  <TableHead>Student ID</TableHead>
                  <TableHead>Book ID</TableHead>
                  <TableHead>Due Date</TableHead>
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
                  borrows?.slice(0, 5).map((b, i) => (
                    <TableRow
                      key={String(b.borrowId)}
                      data-ocid={`dashboard.borrows.item.${i + 1}`}
                    >
                      <TableCell>#{String(b.studentId)}</TableCell>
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
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Footer */}
      <p className="text-center text-xs text-muted-foreground py-4">
        © {new Date().getFullYear()}. Built with love using{" "}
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
