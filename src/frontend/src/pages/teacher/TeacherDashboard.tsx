import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BookMarked,
  Calendar,
  Check,
  ClipboardList,
  CreditCard,
  Phone,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import IDCard from "../../components/IDCard";
import {
  useAssignments,
  useCourses,
  useExams,
  useGetCallRequests,
  useMarkAttendance,
  useStudents,
  useTeachers,
  useTimetable,
  useUpdateCallRequest,
} from "../../hooks/useQueries";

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

interface Props {
  defaultTab?: string;
}

export default function TeacherDashboard({ defaultTab = "overview" }: Props) {
  const { data: courses, isLoading: coursesLoading } = useCourses();
  const { data: students } = useStudents();
  const { data: assignments } = useAssignments();
  const { data: exams, isLoading: examsLoading } = useExams();
  const { data: timetable, isLoading: timetableLoading } = useTimetable();
  const { data: teachers } = useTeachers();
  const markMut = useMarkAttendance();
  const { data: callRequests = [] } = useGetCallRequests();
  const updateCallMut = useUpdateCallRequest();

  const [attendForm, setAttendForm] = useState({
    studentId: "",
    classDate: new Date().toISOString().split("T")[0],
    status: "Present",
  });
  // Attendance edit limit tracking (2 per day, stored locally)
  const [editCountToday, setEditCountToday] = useState(() => {
    const today = new Date().toISOString().split("T")[0];
    const stored = localStorage.getItem(`teacher_edit_count_${today}`);
    return stored ? Number.parseInt(stored, 10) : 0;
  });

  const today = new Date().toISOString().split("T")[0];
  const upcomingExams = exams?.filter((e) => e.examDate >= today) ?? [];

  const sortedTimetable = [...(timetable ?? [])].sort((a, b) => {
    const di = DAYS.indexOf(a.dayOfWeek) - DAYS.indexOf(b.dayOfWeek);
    if (di !== 0) return di;
    return a.startTime.localeCompare(b.startTime);
  });

  const handleMarkAttendance = async () => {
    if (!attendForm.studentId || !attendForm.classDate) {
      toast.error("Student and date required");
      return;
    }
    const today = new Date().toISOString().split("T")[0];
    const isToday = attendForm.classDate === today;
    if (isToday && editCountToday >= 2) {
      toast.error(
        "Daily edit limit reached (2/2). Cannot mark more attendance today.",
      );
      return;
    }
    await markMut.mutateAsync({
      studentId: BigInt(attendForm.studentId),
      classDate: attendForm.classDate,
      status: attendForm.status,
    });
    if (isToday) {
      const newCount = editCountToday + 1;
      setEditCountToday(newCount);
      localStorage.setItem(`teacher_edit_count_${today}`, String(newCount));
    }
    toast.success("Attendance marked");
    setAttendForm((p) => ({ ...p, studentId: "" }));
  };

  const handleCallAction = async (id: bigint, action: "accept" | "decline") => {
    await updateCallMut.mutateAsync({
      id,
      status: action === "accept" ? "accepted" : "declined",
      answer: "",
    });
    if (action === "accept") {
      toast.success("Call request accepted. Video call starting...");
    } else {
      toast.info("Call request declined.");
    }
  };

  const pendingCount = callRequests.filter(
    (r) => r.status === "pending",
  ).length;

  return (
    <div className="space-y-6" data-ocid="teacher_dashboard.page">
      {/* Stats Row */}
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
            <div className="p-2.5 rounded-xl bg-violet-50">
              <Users size={18} className="text-violet-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{students?.length ?? 0}</p>
              <p className="text-xs text-muted-foreground">Students</p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-xl border border-border shadow-xs">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-50">
              <ClipboardList size={18} className="text-amber-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{assignments?.length ?? 0}</p>
              <p className="text-xs text-muted-foreground">Assignments</p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-xl border border-border shadow-xs">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-rose-50">
              <Calendar size={18} className="text-rose-500" />
            </div>
            <div>
              {examsLoading ? (
                <Skeleton className="h-7 w-10" />
              ) : (
                <p className="text-2xl font-bold">{upcomingExams.length}</p>
              )}
              <p className="text-xs text-muted-foreground">Upcoming Exams</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue={defaultTab}>
        <TabsList className="w-full md:w-auto flex flex-wrap h-auto gap-1">
          <TabsTrigger
            value="overview"
            data-ocid="teacher_dashboard.overview.tab"
          >
            Overview
          </TabsTrigger>
          <TabsTrigger
            value="attendance"
            data-ocid="teacher_dashboard.attendance.tab"
          >
            Attendance
          </TabsTrigger>
          <TabsTrigger
            value="timetable"
            data-ocid="teacher_dashboard.timetable.tab"
          >
            Timetable
          </TabsTrigger>
          <TabsTrigger value="exams" data-ocid="teacher_dashboard.exams.tab">
            Exams
          </TabsTrigger>
          <TabsTrigger value="id-card" data-ocid="teacher_dashboard.idcard.tab">
            <CreditCard size={13} className="mr-1" /> ID Card
          </TabsTrigger>
          <TabsTrigger
            value="communication"
            data-ocid="teacher_dashboard.communication.tab"
          >
            <Phone size={13} className="mr-1" /> Calls
            {pendingCount > 0 && (
              <span className="ml-1.5 bg-blue-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                {pendingCount}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4 mt-4">
          <Card className="rounded-xl border border-border shadow-xs">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                My Courses
              </CardTitle>
            </CardHeader>
            <CardContent>
              {coursesLoading ? (
                <div className="space-y-2">
                  {[1, 2].map((n) => (
                    <Skeleton key={n} className="h-12 w-full" />
                  ))}
                </div>
              ) : courses?.length === 0 ? (
                <p
                  className="text-muted-foreground text-sm text-center py-4"
                  data-ocid="teacher_dashboard.courses.empty_state"
                >
                  No courses assigned
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {courses?.map((c, i) => {
                    const teacher = teachers?.find((t) => t.id === c.teacherId);
                    const courseAssignments =
                      assignments?.filter((a) => a.courseId === c.courseId) ??
                      [];
                    return (
                      <div
                        key={String(c.courseId)}
                        className="p-4 rounded-lg border border-border"
                        data-ocid={`teacher_dashboard.course.item.${i + 1}`}
                      >
                        <p className="font-semibold text-sm">{c.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {c.description}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge variant="secondary" className="text-xs">
                            {teacher?.name ?? "Unassigned"}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {courseAssignments.length} assignments
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-border shadow-xs">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Recent Assignments
              </CardTitle>
            </CardHeader>
            <CardContent>
              {assignments?.length === 0 ? (
                <p
                  className="text-muted-foreground text-sm text-center py-4"
                  data-ocid="teacher_dashboard.assignments.empty_state"
                >
                  No assignments
                </p>
              ) : (
                <div className="space-y-2">
                  {assignments?.slice(0, 5).map((a, i) => {
                    const course = courses?.find(
                      (c) => c.courseId === a.courseId,
                    );
                    return (
                      <div
                        key={String(a.assignmentId)}
                        className="flex items-center justify-between p-3 rounded-lg border border-border"
                        data-ocid={`teacher_dashboard.assignment.item.${i + 1}`}
                      >
                        <div>
                          <p className="font-medium text-sm">{a.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {course?.title ?? "Unknown"}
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
        </TabsContent>

        <TabsContent value="attendance" className="mt-4">
          <Card className="rounded-xl border border-border shadow-xs">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Mark Attendance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                <div>
                  <Label>Student</Label>
                  <Select
                    value={attendForm.studentId}
                    onValueChange={(v) =>
                      setAttendForm((p) => ({ ...p, studentId: v }))
                    }
                  >
                    <SelectTrigger data-ocid="teacher_dashboard.student.select">
                      <SelectValue placeholder="Select student" />
                    </SelectTrigger>
                    <SelectContent>
                      {students?.map((s) => (
                        <SelectItem key={String(s.id)} value={String(s.id)}>
                          {s.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Date</Label>
                  <Input
                    type="date"
                    value={attendForm.classDate}
                    onChange={(e) =>
                      setAttendForm((p) => ({
                        ...p,
                        classDate: e.target.value,
                      }))
                    }
                    data-ocid="teacher_dashboard.date.input"
                  />
                </div>
                <div>
                  <Label>Status</Label>
                  <Select
                    value={attendForm.status}
                    onValueChange={(v) =>
                      setAttendForm((p) => ({ ...p, status: v }))
                    }
                  >
                    <SelectTrigger data-ocid="teacher_dashboard.status.select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Present">Present</SelectItem>
                      <SelectItem value="Absent">Absent</SelectItem>
                      <SelectItem value="Late">Late</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-medium ${editCountToday >= 2 ? "text-red-600" : "text-muted-foreground"}`}
                    >
                      Edits today: {editCountToday}/2
                    </span>
                    {editCountToday >= 2 && (
                      <span className="text-xs text-red-600 font-semibold">
                        Daily limit reached
                      </span>
                    )}
                  </div>
                  <Button
                    onClick={handleMarkAttendance}
                    disabled={
                      markMut.isPending ||
                      (editCountToday >= 2 &&
                        attendForm.classDate ===
                          new Date().toISOString().split("T")[0])
                    }
                    data-ocid="teacher_dashboard.mark_attendance.button"
                  >
                    {markMut.isPending ? "Saving..." : "Mark Attendance"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="timetable" className="mt-4">
          <Card className="rounded-xl border border-border shadow-xs">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Weekly Schedule
              </CardTitle>
            </CardHeader>
            <CardContent>
              {timetableLoading ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((n) => (
                    <Skeleton key={n} className="h-12 w-full" />
                  ))}
                </div>
              ) : sortedTimetable.length === 0 ? (
                <p
                  className="text-muted-foreground text-sm text-center py-4"
                  data-ocid="teacher_dashboard.timetable.empty_state"
                >
                  No schedule entries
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
                        data-ocid={`teacher_dashboard.timetable.item.${i + 1}`}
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

        <TabsContent value="exams" className="mt-4">
          <Card className="rounded-xl border border-border shadow-xs">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Upcoming Exams
              </CardTitle>
            </CardHeader>
            <CardContent>
              {examsLoading ? (
                <div className="space-y-2">
                  {[1, 2].map((n) => (
                    <Skeleton key={n} className="h-14 w-full" />
                  ))}
                </div>
              ) : upcomingExams.length === 0 ? (
                <p
                  className="text-muted-foreground text-sm text-center py-4"
                  data-ocid="teacher_dashboard.exams.empty_state"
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
                        data-ocid={`teacher_dashboard.exam.item.${i + 1}`}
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

        <TabsContent value="id-card" className="mt-4">
          <div className="flex flex-col items-center gap-4">
            <IDCard
              printId="teacher-id-card"
              data={{
                type: "teacher",
                id: "T-0001",
                name:
                  teachers?.find((t) => t.id === BigInt(1))?.name ?? "Teacher",
                subInfo:
                  teachers?.find((t) => t.id === BigInt(1))?.subject ??
                  "Subject",
                email: teachers?.find((t) => t.id === BigInt(1))?.email,
                rollNo: "T-0001",
              }}
            />
          </div>
        </TabsContent>

        <TabsContent value="communication" className="mt-4">
          <Card className="rounded-xl border border-border shadow-xs">
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Phone size={16} /> Student Call Requests
                {pendingCount > 0 && (
                  <Badge className="bg-blue-600 text-white hover:bg-blue-600 ml-1">
                    {pendingCount} pending
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {callRequests.length === 0 ? (
                <p
                  className="text-muted-foreground text-sm text-center py-8"
                  data-ocid="teacher_dashboard.calls.empty_state"
                >
                  No call requests
                </p>
              ) : (
                <div className="space-y-3">
                  {callRequests.map((req, i) => {
                    const student = students?.find(
                      (s) => s.id === req.studentId,
                    );
                    const studentName =
                      student?.name ?? `Student #${String(req.studentId)}`;
                    const requestedAt = new Date(
                      Number(req.createdAt) / 1_000_000,
                    ).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    });
                    return (
                      <div
                        key={String(req.id)}
                        className="flex items-center justify-between p-4 rounded-lg border border-border"
                        data-ocid={`teacher_dashboard.call_request.item.${i + 1}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                            <span className="text-sm font-bold text-blue-600">
                              {studentName
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                            </span>
                          </div>
                          <div>
                            <p className="font-semibold text-sm">
                              {studentName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Grade {student?.grade ?? "–"} · Requested at{" "}
                              {requestedAt}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {req.status === "pending" ? (
                            <>
                              <Button
                                size="sm"
                                className="bg-emerald-600 hover:bg-emerald-700 h-8"
                                onClick={() =>
                                  handleCallAction(req.id, "accept")
                                }
                                data-ocid={`teacher_dashboard.call_accept.button.${i + 1}`}
                              >
                                <Check size={13} className="mr-1" /> Accept
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8"
                                onClick={() =>
                                  handleCallAction(req.id, "decline")
                                }
                                data-ocid={`teacher_dashboard.call_decline.button.${i + 1}`}
                              >
                                <X size={13} className="mr-1" /> Decline
                              </Button>
                            </>
                          ) : (
                            <Badge
                              variant="secondary"
                              className={
                                req.status === "accepted"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-muted text-muted-foreground"
                              }
                            >
                              {req.status === "accepted"
                                ? "Accepted"
                                : "Declined"}
                            </Badge>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
