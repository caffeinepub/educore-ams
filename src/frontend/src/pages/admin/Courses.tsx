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
import { ChevronDown, ChevronUp, Plus, Trash2, Users } from "lucide-react";
import { Fragment, useState } from "react";
import { toast } from "sonner";
import type { Course } from "../../backend";
import {
  useAddAssignment,
  useAddCourse,
  useAssignments,
  useCourses,
  useDeleteCourse,
  useEnrollStudent,
  useStudents,
  useTeachers,
} from "../../hooks/useQueries";

export default function Courses() {
  const { data: courses, isLoading } = useCourses();
  const { data: teachers } = useTeachers();
  const { data: students } = useStudents();
  const { data: assignments } = useAssignments();
  const addCourseMut = useAddCourse();
  const deleteCourseMut = useDeleteCourse();
  const addAssignmentMut = useAddAssignment();
  const enrollMut = useEnrollStudent();

  const [courseForm, setCourseForm] = useState({
    title: "",
    description: "",
    teacherId: "",
  });
  const [expandedCourse, setExpandedCourse] = useState<bigint | null>(null);
  const [enrollingCourse, setEnrollingCourse] = useState<bigint | null>(null);
  const [enrollStudentId, setEnrollStudentId] = useState("");
  const [assignmentForms, setAssignmentForms] = useState<
    Record<string, { title: string; description: string; dueDate: string }>
  >({});

  const handleAddCourse = async () => {
    if (!courseForm.title || !courseForm.teacherId) {
      toast.error("Title and teacher required");
      return;
    }
    await addCourseMut.mutateAsync({
      title: courseForm.title,
      description: courseForm.description,
      teacherId: BigInt(courseForm.teacherId),
    });
    toast.success("Course added");
    setCourseForm({ title: "", description: "", teacherId: "" });
  };

  const handleDeleteCourse = async (id: bigint) => {
    await deleteCourseMut.mutateAsync(id);
    toast.success("Course deleted");
  };

  const handleEnrollStudent = async (courseId: bigint) => {
    if (!enrollStudentId) {
      toast.error("Select a student to enroll");
      return;
    }
    await enrollMut.mutateAsync({
      studentId: BigInt(enrollStudentId),
      courseId,
    });
    toast.success("Student enrolled");
    setEnrollStudentId("");
    setEnrollingCourse(null);
  };

  const handleAddAssignment = async (courseId: bigint) => {
    const key = String(courseId);
    const af = assignmentForms[key];
    if (!af?.title || !af?.dueDate) {
      toast.error("Title and due date required");
      return;
    }
    await addAssignmentMut.mutateAsync({
      courseId,
      title: af.title,
      description: af.description ?? "",
      dueDate: af.dueDate,
    });
    toast.success("Assignment added");
    setAssignmentForms((p) => ({
      ...p,
      [key]: { title: "", description: "", dueDate: "" },
    }));
  };

  const getAssignmentForm = (courseId: bigint) => {
    const key = String(courseId);
    return assignmentForms[key] ?? { title: "", description: "", dueDate: "" };
  };

  const setAssignmentForm = (
    courseId: bigint,
    vals: Partial<{ title: string; description: string; dueDate: string }>,
  ) => {
    const key = String(courseId);
    setAssignmentForms((p) => ({
      ...p,
      [key]: { ...getAssignmentForm(courseId), ...vals },
    }));
  };

  return (
    <div className="space-y-6" data-ocid="courses.page">
      {/* Add Course */}
      <Card className="rounded-xl border border-border shadow-xs">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Add Course</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div>
              <Label>Course Title</Label>
              <Input
                data-ocid="courses.title.input"
                value={courseForm.title}
                onChange={(e) =>
                  setCourseForm((p) => ({ ...p, title: e.target.value }))
                }
                placeholder="e.g. Mathematics"
              />
            </div>
            <div>
              <Label>Description</Label>
              <Input
                data-ocid="courses.description.input"
                value={courseForm.description}
                onChange={(e) =>
                  setCourseForm((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="Brief description"
              />
            </div>
            <div>
              <Label>Teacher</Label>
              <Select
                value={courseForm.teacherId}
                onValueChange={(v) =>
                  setCourseForm((p) => ({ ...p, teacherId: v }))
                }
              >
                <SelectTrigger data-ocid="courses.teacher.select">
                  <SelectValue placeholder="Select teacher" />
                </SelectTrigger>
                <SelectContent>
                  {teachers?.map((t) => (
                    <SelectItem key={String(t.id)} value={String(t.id)}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              onClick={handleAddCourse}
              disabled={addCourseMut.isPending}
              data-ocid="courses.add.button"
            >
              <Plus size={14} className="mr-1" />
              {addCourseMut.isPending ? "Adding..." : "Add Course"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Courses Table */}
      <Card className="rounded-xl border border-border shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base font-semibold">Courses</CardTitle>
          <Badge variant="secondary">{courses?.length ?? 0} courses</Badge>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Teacher</TableHead>
                <TableHead>Assignments</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody data-ocid="courses.table">
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={4}>
                    <Skeleton className="h-4 w-full" />
                  </TableCell>
                </TableRow>
              ) : courses?.length === 0 ? (
                <TableRow data-ocid="courses.empty_state">
                  <TableCell
                    colSpan={4}
                    className="text-center text-muted-foreground py-10"
                  >
                    No courses yet.
                  </TableCell>
                </TableRow>
              ) : (
                courses?.map((c: Course, i) => {
                  const teacher = teachers?.find((t) => t.id === c.teacherId);
                  const courseAssignments =
                    assignments?.filter((a) => a.courseId === c.courseId) ?? [];
                  const isExpanded = expandedCourse === c.courseId;
                  const isEnrolling = enrollingCourse === c.courseId;
                  return (
                    <Fragment key={String(c.courseId)}>
                      <TableRow data-ocid={`courses.item.${i + 1}`}>
                        <TableCell className="font-medium">{c.title}</TableCell>
                        <TableCell>
                          {teacher?.name ?? `#${String(c.teacherId)}`}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">
                            {courseAssignments.length} assignments
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1 flex-wrap">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                setExpandedCourse(
                                  isExpanded ? null : c.courseId,
                                )
                              }
                              data-ocid={`courses.assignments.toggle.${i + 1}`}
                            >
                              {isExpanded ? (
                                <ChevronUp size={13} />
                              ) : (
                                <ChevronDown size={13} />
                              )}
                              Assignments
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                setEnrollingCourse(
                                  isEnrolling ? null : c.courseId,
                                )
                              }
                              data-ocid={`courses.enroll.toggle.${i + 1}`}
                            >
                              <Users size={13} className="mr-1" />
                              Enroll
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-destructive hover:text-destructive"
                              onClick={() => handleDeleteCourse(c.courseId)}
                              data-ocid={`courses.delete_button.${i + 1}`}
                            >
                              <Trash2 size={13} />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>

                      {isEnrolling && (
                        <TableRow key={`${String(c.courseId)}-enroll`}>
                          <TableCell colSpan={4} className="bg-muted/20 p-4">
                            <div className="flex gap-2 items-end">
                              <div className="flex-1">
                                <Label className="text-xs mb-1 block">
                                  Enroll Student in {c.title}
                                </Label>
                                <Select
                                  value={enrollStudentId}
                                  onValueChange={setEnrollStudentId}
                                >
                                  <SelectTrigger
                                    data-ocid={`courses.enroll_student.select.${i + 1}`}
                                  >
                                    <SelectValue placeholder="Select student" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {students?.map((s) => (
                                      <SelectItem
                                        key={String(s.id)}
                                        value={String(s.id)}
                                      >
                                        {s.name} — Grade {s.grade}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                              <Button
                                size="sm"
                                onClick={() => handleEnrollStudent(c.courseId)}
                                disabled={enrollMut.isPending}
                                data-ocid={`courses.enroll_confirm.button.${i + 1}`}
                              >
                                {enrollMut.isPending
                                  ? "Enrolling..."
                                  : "Enroll"}
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}

                      {isExpanded && (
                        <TableRow key={`${String(c.courseId)}-expanded`}>
                          <TableCell colSpan={4} className="bg-muted/30 p-4">
                            <div className="space-y-3">
                              <p className="text-sm font-semibold">
                                Assignments for {c.title}
                              </p>
                              {courseAssignments.length === 0 ? (
                                <p className="text-sm text-muted-foreground">
                                  No assignments yet.
                                </p>
                              ) : (
                                <ul className="space-y-1">
                                  {courseAssignments.map((a) => (
                                    <li
                                      key={String(a.assignmentId)}
                                      className="flex items-center justify-between text-sm"
                                    >
                                      <span className="font-medium">
                                        {a.title}
                                      </span>
                                      <Badge variant="outline">
                                        Due {a.dueDate}
                                      </Badge>
                                    </li>
                                  ))}
                                </ul>
                              )}
                              <div className="border-t pt-3">
                                <p className="text-xs font-semibold mb-2 text-muted-foreground">
                                  Add Assignment
                                </p>
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-2 items-end">
                                  <Input
                                    placeholder="Title"
                                    value={getAssignmentForm(c.courseId).title}
                                    onChange={(e) =>
                                      setAssignmentForm(c.courseId, {
                                        title: e.target.value,
                                      })
                                    }
                                    data-ocid={`courses.assignment_title.input.${i + 1}`}
                                  />
                                  <Textarea
                                    placeholder="Description"
                                    className="h-9 py-1 resize-none"
                                    value={
                                      getAssignmentForm(c.courseId).description
                                    }
                                    onChange={(e) =>
                                      setAssignmentForm(c.courseId, {
                                        description: e.target.value,
                                      })
                                    }
                                    data-ocid={`courses.assignment_desc.textarea.${i + 1}`}
                                  />
                                  <Input
                                    type="date"
                                    value={
                                      getAssignmentForm(c.courseId).dueDate
                                    }
                                    onChange={(e) =>
                                      setAssignmentForm(c.courseId, {
                                        dueDate: e.target.value,
                                      })
                                    }
                                    data-ocid={`courses.assignment_due.input.${i + 1}`}
                                  />
                                  <Button
                                    size="sm"
                                    onClick={() =>
                                      handleAddAssignment(c.courseId)
                                    }
                                    disabled={addAssignmentMut.isPending}
                                    data-ocid={`courses.add_assignment.button.${i + 1}`}
                                  >
                                    <Plus size={12} className="mr-1" /> Add
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </Fragment>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
