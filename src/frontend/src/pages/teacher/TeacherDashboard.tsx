import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BookMarked, ClipboardList } from "lucide-react";
import { useAssignments, useCourses } from "../../hooks/useQueries";

export default function TeacherDashboard() {
  const { data: courses, isLoading: coursesLoading } = useCourses();
  const { data: assignments, isLoading: assignLoading } = useAssignments();

  const recentAssignments = assignments?.slice(0, 5) ?? [];

  return (
    <div className="space-y-6" data-ocid="teacher_dashboard.page">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              <p className="text-sm text-muted-foreground">Active Courses</p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-xl border border-border shadow-xs">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-amber-50">
              <ClipboardList size={20} className="text-amber-500" />
            </div>
            <div>
              {assignLoading ? (
                <Skeleton className="h-8 w-12" />
              ) : (
                <p className="text-3xl font-bold">{assignments?.length ?? 0}</p>
              )}
              <p className="text-sm text-muted-foreground">Total Assignments</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-xl border border-border shadow-xs">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Recent Assignments
          </CardTitle>
        </CardHeader>
        <CardContent>
          {assignLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((n) => (
                <Skeleton key={n} className="h-10 w-full" />
              ))}
            </div>
          ) : recentAssignments.length === 0 ? (
            <p
              className="text-muted-foreground text-sm py-4 text-center"
              data-ocid="teacher_dashboard.assignments.empty_state"
            >
              No assignments yet.
            </p>
          ) : (
            <div className="space-y-2">
              {recentAssignments.map((a, i) => {
                const course = courses?.find((c) => c.courseId === a.courseId);
                return (
                  <div
                    key={String(a.assignmentId)}
                    className="flex items-center justify-between p-3 rounded-lg border border-border"
                    data-ocid={`teacher_dashboard.assignment.item.${i + 1}`}
                  >
                    <div>
                      <p className="font-medium text-sm">{a.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {course?.title ?? "Unknown Course"}
                      </p>
                    </div>
                    <Badge variant="outline">Due {a.dueDate}</Badge>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="rounded-xl border border-border shadow-xs">
        <CardHeader>
          <CardTitle className="text-base font-semibold">My Courses</CardTitle>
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
              className="text-muted-foreground text-sm py-4 text-center"
              data-ocid="teacher_dashboard.courses.empty_state"
            >
              No courses assigned.
            </p>
          ) : (
            <div className="space-y-2">
              {courses?.map((c, i) => (
                <div
                  key={String(c.courseId)}
                  className="flex items-center justify-between p-3 rounded-lg border border-border"
                  data-ocid={`teacher_dashboard.course.item.${i + 1}`}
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
    </div>
  );
}
