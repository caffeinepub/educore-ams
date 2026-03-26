import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BookMarked, BookOpen, CalendarCheck } from "lucide-react";
import {
  useAttendance,
  useBorrowRecords,
  useCourses,
} from "../../hooks/useQueries";

export default function StudentDashboard() {
  const { data: courses, isLoading: coursesLoading } = useCourses();
  const { data: attendance, isLoading: attendLoading } = useAttendance();
  const { data: borrows, isLoading: borrowsLoading } = useBorrowRecords();

  const activeBorrows = borrows?.filter((b) => !b.returned) ?? [];
  const presentCount =
    attendance?.filter((a) => a.status === "Present").length ?? 0;
  const totalAttend = attendance?.length ?? 0;
  const attendRate =
    totalAttend > 0 ? Math.round((presentCount / totalAttend) * 100) : 0;

  return (
    <div className="space-y-6" data-ocid="student_dashboard.page">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="rounded-xl border border-border shadow-xs">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-blue-50">
              <BookMarked size={20} className="text-blue-500" />
            </div>
            <div>
              {coursesLoading ? (
                <Skeleton className="h-8 w-12" />
              ) : (
                <p className="text-3xl font-bold">{courses?.length ?? 0}</p>
              )}
              <p className="text-sm text-muted-foreground">Enrolled Courses</p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-xl border border-border shadow-xs">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-emerald-50">
              <CalendarCheck size={20} className="text-emerald-500" />
            </div>
            <div>
              {attendLoading ? (
                <Skeleton className="h-8 w-12" />
              ) : (
                <p className="text-3xl font-bold">{attendRate}%</p>
              )}
              <p className="text-sm text-muted-foreground">Attendance Rate</p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-xl border border-border shadow-xs">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-violet-50">
              <BookOpen size={20} className="text-violet-500" />
            </div>
            <div>
              {borrowsLoading ? (
                <Skeleton className="h-8 w-12" />
              ) : (
                <p className="text-3xl font-bold">{activeBorrows.length}</p>
              )}
              <p className="text-sm text-muted-foreground">Books Borrowed</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="rounded-xl border border-border shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Enrolled Courses
            </CardTitle>
          </CardHeader>
          <CardContent>
            {coursesLoading ? (
              <div className="space-y-2">
                {[1, 2].map((n) => (
                  <Skeleton key={n} className="h-10 w-full" />
                ))}
              </div>
            ) : courses?.length === 0 ? (
              <p
                className="text-muted-foreground text-sm text-center py-4"
                data-ocid="student_dashboard.courses.empty_state"
              >
                No enrolled courses.
              </p>
            ) : (
              <div className="space-y-2">
                {courses?.map((c, i) => (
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
              <div className="space-y-2">
                {[1, 2].map((n) => (
                  <Skeleton key={n} className="h-10 w-full" />
                ))}
              </div>
            ) : activeBorrows.length === 0 ? (
              <p
                className="text-muted-foreground text-sm text-center py-4"
                data-ocid="student_dashboard.borrows.empty_state"
              >
                No books currently borrowed.
              </p>
            ) : (
              <div className="space-y-2">
                {activeBorrows.map((b, i) => (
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
            <div className="space-y-2">
              {[1, 2, 3].map((n) => (
                <Skeleton key={n} className="h-8 w-full" />
              ))}
            </div>
          ) : attendance?.length === 0 ? (
            <p
              className="text-muted-foreground text-sm text-center py-4"
              data-ocid="student_dashboard.attendance.empty_state"
            >
              No attendance records.
            </p>
          ) : (
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {attendance?.slice(0, 10).map((a, i) => (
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
    </div>
  );
}
