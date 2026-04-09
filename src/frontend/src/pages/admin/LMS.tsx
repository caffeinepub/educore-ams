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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { BookOpen, ClipboardList, Megaphone } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddAnnouncement,
  useAddAssignment,
  useAnnouncements,
  useAssignments,
  useCourses,
  useStudents,
  useSubmissions,
} from "../../hooks/useQueries";

export default function LMS() {
  const { data: announcements, isLoading: announcementsLoading } =
    useAnnouncements();
  const { data: courses } = useCourses();
  const { data: assignments, isLoading: assignmentsLoading } = useAssignments();
  const { data: submissions, isLoading: submissionsLoading } = useSubmissions();
  const { data: students } = useStudents();
  const addAnnouncementMut = useAddAnnouncement();
  const addAssignmentMut = useAddAssignment();

  const [announcementForm, setAnnouncementForm] = useState({
    courseId: "",
    title: "",
    content: "",
  });
  const [assignmentForm, setAssignmentForm] = useState({
    courseId: "",
    title: "",
    description: "",
    dueDate: "",
  });
  const [activeTab, setActiveTab] = useState<
    "announcements" | "assignments" | "submissions"
  >("announcements");

  const handleAddAnnouncement = async () => {
    if (
      !announcementForm.courseId ||
      !announcementForm.title ||
      !announcementForm.content
    ) {
      toast.error("All fields required");
      return;
    }
    await addAnnouncementMut.mutateAsync({
      courseId: BigInt(announcementForm.courseId),
      title: announcementForm.title,
      content: announcementForm.content,
      createdAt: new Date().toISOString(),
    });
    toast.success("Announcement posted");
    setAnnouncementForm({ courseId: "", title: "", content: "" });
  };

  const handleAddAssignment = async () => {
    if (
      !assignmentForm.courseId ||
      !assignmentForm.title ||
      !assignmentForm.dueDate
    ) {
      toast.error("Course, title, and due date are required");
      return;
    }
    await addAssignmentMut.mutateAsync({
      courseId: BigInt(assignmentForm.courseId),
      title: assignmentForm.title,
      description: assignmentForm.description,
      dueDate: assignmentForm.dueDate,
    });
    toast.success("Assignment added");
    setAssignmentForm({
      courseId: "",
      title: "",
      description: "",
      dueDate: "",
    });
  };

  const tabs = [
    { key: "announcements" as const, label: "Announcements", icon: Megaphone },
    { key: "assignments" as const, label: "Assignments", icon: BookOpen },
    { key: "submissions" as const, label: "Submissions", icon: ClipboardList },
  ];

  return (
    <div className="space-y-6" data-ocid="lms.page">
      {/* Tab Navigation */}
      <div className="flex gap-1 bg-muted/40 p-1 rounded-lg w-fit">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key)}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
              activeTab === key
                ? "bg-card shadow-sm text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
            data-ocid={`lms.tab.${key}`}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {/* Announcements Tab */}
      {activeTab === "announcements" && (
        <>
          <Card className="rounded-xl border border-border shadow-xs">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Post Announcement
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label>Course</Label>
                <Select
                  value={announcementForm.courseId}
                  onValueChange={(v) =>
                    setAnnouncementForm((p) => ({ ...p, courseId: v }))
                  }
                >
                  <SelectTrigger data-ocid="lms.course.select">
                    <SelectValue placeholder="Select course" />
                  </SelectTrigger>
                  <SelectContent>
                    {courses?.map((c) => (
                      <SelectItem
                        key={String(c.courseId)}
                        value={String(c.courseId)}
                      >
                        {c.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Title</Label>
                <Input
                  data-ocid="lms.title.input"
                  value={announcementForm.title}
                  onChange={(e) =>
                    setAnnouncementForm((p) => ({
                      ...p,
                      title: e.target.value,
                    }))
                  }
                  placeholder="Announcement title"
                />
              </div>
              <div>
                <Label>Content</Label>
                <Textarea
                  data-ocid="lms.content.textarea"
                  value={announcementForm.content}
                  onChange={(e) =>
                    setAnnouncementForm((p) => ({
                      ...p,
                      content: e.target.value,
                    }))
                  }
                  placeholder="Announcement content..."
                  rows={4}
                />
              </div>
              <Button
                onClick={handleAddAnnouncement}
                disabled={addAnnouncementMut.isPending}
                data-ocid="lms.post.button"
              >
                <Megaphone size={14} className="mr-1" />
                {addAnnouncementMut.isPending
                  ? "Posting..."
                  : "Post Announcement"}
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-border shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base font-semibold">
                Announcements
              </CardTitle>
              <Badge variant="secondary">
                {announcements?.length ?? 0} total
              </Badge>
            </CardHeader>
            <CardContent>
              {announcementsLoading ? (
                <div className="space-y-3" data-ocid="lms.loading_state">
                  {[1, 2, 3].map((n) => (
                    <Skeleton key={n} className="h-16 w-full rounded-lg" />
                  ))}
                </div>
              ) : announcements?.length === 0 ? (
                <div
                  className="text-center py-10 text-muted-foreground"
                  data-ocid="lms.empty_state"
                >
                  <Megaphone size={40} className="mx-auto mb-2 opacity-30" />
                  <p>No announcements yet. Post one above!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {announcements?.map((a, i) => {
                    const course = courses?.find(
                      (c) => c.courseId === a.courseId,
                    );
                    return (
                      <div
                        key={String(a.announcementId)}
                        className="p-4 rounded-lg border border-border"
                        data-ocid={`lms.item.${i + 1}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-sm">{a.title}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {course?.title ?? "Unknown Course"} ·{" "}
                              {new Date(a.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <Badge variant="secondary" className="shrink-0">
                            {course?.title ?? `#${String(a.courseId)}`}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-2">
                          {a.content}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {/* Assignments Tab */}
      {activeTab === "assignments" && (
        <>
          <Card className="rounded-xl border border-border shadow-xs">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Add Assignment
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Course</Label>
                  <Select
                    value={assignmentForm.courseId}
                    onValueChange={(v) =>
                      setAssignmentForm((p) => ({ ...p, courseId: v }))
                    }
                  >
                    <SelectTrigger data-ocid="lms.assignment_course.select">
                      <SelectValue placeholder="Select course" />
                    </SelectTrigger>
                    <SelectContent>
                      {courses?.map((c) => (
                        <SelectItem
                          key={String(c.courseId)}
                          value={String(c.courseId)}
                        >
                          {c.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Title</Label>
                  <Input
                    data-ocid="lms.assignment_title.input"
                    value={assignmentForm.title}
                    onChange={(e) =>
                      setAssignmentForm((p) => ({
                        ...p,
                        title: e.target.value,
                      }))
                    }
                    placeholder="Assignment title"
                  />
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea
                    data-ocid="lms.assignment_desc.textarea"
                    value={assignmentForm.description}
                    onChange={(e) =>
                      setAssignmentForm((p) => ({
                        ...p,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Instructions or details..."
                    rows={3}
                  />
                </div>
                <div>
                  <Label>Due Date</Label>
                  <Input
                    data-ocid="lms.assignment_due.input"
                    type="date"
                    value={assignmentForm.dueDate}
                    onChange={(e) =>
                      setAssignmentForm((p) => ({
                        ...p,
                        dueDate: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>
              <Button
                className="mt-4"
                onClick={handleAddAssignment}
                disabled={addAssignmentMut.isPending}
                data-ocid="lms.add_assignment.button"
              >
                <BookOpen size={14} className="mr-1" />
                {addAssignmentMut.isPending ? "Adding..." : "Add Assignment"}
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-border shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base font-semibold">
                All Assignments
              </CardTitle>
              <Badge variant="secondary">
                {assignments?.length ?? 0} total
              </Badge>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Course</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Due Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody data-ocid="lms.assignments.table">
                    {assignmentsLoading ? (
                      <TableRow>
                        <TableCell colSpan={4}>
                          <Skeleton className="h-4 w-full" />
                        </TableCell>
                      </TableRow>
                    ) : assignments?.length === 0 ? (
                      <TableRow data-ocid="lms.assignments.empty_state">
                        <TableCell
                          colSpan={4}
                          className="text-center text-muted-foreground py-10"
                        >
                          No assignments yet.
                        </TableCell>
                      </TableRow>
                    ) : (
                      assignments?.map((a, i) => {
                        const course = courses?.find(
                          (c) => c.courseId === a.courseId,
                        );
                        return (
                          <TableRow
                            key={String(a.assignmentId)}
                            data-ocid={`lms.assignment_item.${i + 1}`}
                          >
                            <TableCell className="font-medium">
                              {a.title}
                            </TableCell>
                            <TableCell>
                              {course?.title ?? `#${String(a.courseId)}`}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">
                              {a.description}
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">{a.dueDate}</Badge>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Submissions Tab */}
      {activeTab === "submissions" && (
        <Card className="rounded-xl border border-border shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base font-semibold">
              Assignment Submissions
            </CardTitle>
            <Badge variant="secondary">{submissions?.length ?? 0} total</Badge>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Assignment</TableHead>
                    <TableHead>Submitted At</TableHead>
                    <TableHead>Content</TableHead>
                    <TableHead>File</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody data-ocid="lms.submissions.table">
                  {submissionsLoading ? (
                    <TableRow>
                      <TableCell colSpan={5}>
                        <Skeleton className="h-4 w-full" />
                      </TableCell>
                    </TableRow>
                  ) : submissions?.length === 0 ? (
                    <TableRow data-ocid="lms.submissions.empty_state">
                      <TableCell
                        colSpan={5}
                        className="text-center text-muted-foreground py-10"
                      >
                        <ClipboardList
                          size={40}
                          className="mx-auto mb-2 opacity-30"
                        />
                        <p>No submissions yet.</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    submissions?.map((s, i) => {
                      const student = students?.find(
                        (st) => st.id === s.studentId,
                      );
                      const assignment = assignments?.find(
                        (a) => a.assignmentId === s.assignmentId,
                      );
                      return (
                        <TableRow
                          key={String(s.submissionId)}
                          data-ocid={`lms.submission_item.${i + 1}`}
                        >
                          <TableCell className="font-medium">
                            {student?.name ?? `#${String(s.studentId)}`}
                          </TableCell>
                          <TableCell>
                            {assignment?.title ?? `#${String(s.assignmentId)}`}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {new Date(
                              Number(s.submittedAt),
                            ).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground max-w-[180px] truncate">
                            {s.content}
                          </TableCell>
                          <TableCell>
                            {s.fileId ? (
                              <Badge variant="secondary" className="text-xs">
                                {s.fileType || "Attached"}
                              </Badge>
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                —
                              </span>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
