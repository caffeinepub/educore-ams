import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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
import { ExternalLink, FileUp, Plus, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import {
  useAddExam,
  useCourses,
  useDeleteExam,
  useExams,
} from "../../hooks/useQueries";

export default function Exams() {
  const { data: exams, isLoading } = useExams();
  const { data: courses } = useCourses();
  const addMut = useAddExam();
  const deleteMut = useDeleteExam();

  const [form, setForm] = useState({
    courseId: "",
    title: "",
    examDate: "",
    totalMarks: "100",
    venue: "",
  });
  const [deleteId, setDeleteId] = useState<bigint | null>(null);
  const [paperFile, setPaperFile] = useState<File | null>(null);
  // local map of examId -> object URL for uploaded papers
  const [examPapers, setExamPapers] = useState<Map<string, string>>(new Map());
  const fileRef = useRef<HTMLInputElement>(null);

  const handleAdd = async () => {
    if (!form.courseId || !form.title || !form.examDate) {
      toast.error("Course, title, and date are required");
      return;
    }
    const examId = await addMut.mutateAsync({
      courseId: BigInt(form.courseId),
      title: form.title,
      examDate: form.examDate,
      totalMarks: BigInt(form.totalMarks || "100"),
      venue: form.venue,
    });
    // If a paper was selected, store it locally
    if (paperFile && examId !== undefined) {
      const url = URL.createObjectURL(paperFile);
      setExamPapers((prev) => new Map(prev).set(String(examId), url));
      setPaperFile(null);
      if (fileRef.current) fileRef.current.value = "";
    }
    toast.success("Exam scheduled");
    setForm({
      courseId: "",
      title: "",
      examDate: "",
      totalMarks: "100",
      venue: "",
    });
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="space-y-6" data-ocid="exams.page">
      <Card className="rounded-xl border border-border shadow-xs">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Schedule Exam
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 items-end">
            <div>
              <Label>Course</Label>
              <Select
                value={form.courseId}
                onValueChange={(v) => setForm((p) => ({ ...p, courseId: v }))}
              >
                <SelectTrigger data-ocid="exams.course.select">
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
                data-ocid="exams.title.input"
                value={form.title}
                onChange={(e) =>
                  setForm((p) => ({ ...p, title: e.target.value }))
                }
                placeholder="e.g. Midterm Exam"
              />
            </div>
            <div>
              <Label>Date</Label>
              <Input
                data-ocid="exams.date.input"
                type="date"
                value={form.examDate}
                onChange={(e) =>
                  setForm((p) => ({ ...p, examDate: e.target.value }))
                }
              />
            </div>
            <div>
              <Label>Total Marks</Label>
              <Input
                data-ocid="exams.marks.input"
                type="number"
                value={form.totalMarks}
                onChange={(e) =>
                  setForm((p) => ({ ...p, totalMarks: e.target.value }))
                }
              />
            </div>
            <div>
              <Label>Venue</Label>
              <Input
                data-ocid="exams.venue.input"
                value={form.venue}
                onChange={(e) =>
                  setForm((p) => ({ ...p, venue: e.target.value }))
                }
                placeholder="e.g. Room 101"
              />
            </div>
          </div>
          <div className="mt-4">
            <Label>Exam Paper (PDF, optional)</Label>
            <div className="flex gap-2 items-center mt-1">
              <Input
                ref={fileRef}
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => setPaperFile(e.target.files?.[0] ?? null)}
                className="flex-1"
                data-ocid="exams.paper.upload_button"
              />
              {paperFile && (
                <Badge
                  variant="secondary"
                  className="flex-shrink-0 bg-blue-100 text-blue-700"
                >
                  <FileUp size={12} className="mr-1" />
                  {paperFile.name}
                </Badge>
              )}
            </div>
          </div>
          <Button
            className="mt-4"
            onClick={handleAdd}
            disabled={addMut.isPending}
            data-ocid="exams.add.button"
          >
            <Plus size={14} className="mr-1" />
            {addMut.isPending ? "Saving..." : "Schedule Exam"}
          </Button>
        </CardContent>
      </Card>

      <Card className="rounded-xl border border-border shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base font-semibold">All Exams</CardTitle>
          <Badge variant="secondary">{exams?.length ?? 0} exams</Badge>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Marks</TableHead>
                  <TableHead>Venue</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Paper</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody data-ocid="exams.table">
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={8}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  </TableRow>
                ) : exams?.length === 0 ? (
                  <TableRow data-ocid="exams.empty_state">
                    <TableCell
                      colSpan={8}
                      className="text-center text-muted-foreground py-10"
                    >
                      No exams scheduled
                    </TableCell>
                  </TableRow>
                ) : (
                  exams?.map((e, i) => {
                    const course = courses?.find(
                      (c) => c.courseId === e.courseId,
                    );
                    const isPast = e.examDate < today;
                    const paperUrl =
                      examPapers.get(String(e.examId)) ??
                      (e.examPaperFileId || null);
                    return (
                      <TableRow
                        key={String(e.examId)}
                        data-ocid={`exams.item.${i + 1}`}
                      >
                        <TableCell className="font-medium">{e.title}</TableCell>
                        <TableCell>
                          {course?.title ?? `#${String(e.courseId)}`}
                        </TableCell>
                        <TableCell>{e.examDate}</TableCell>
                        <TableCell>{String(e.totalMarks)}</TableCell>
                        <TableCell>{e.venue}</TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className={
                              isPast
                                ? "bg-slate-100 text-slate-600"
                                : "bg-blue-100 text-blue-700"
                            }
                          >
                            {isPast ? "Completed" : "Upcoming"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {paperUrl ? (
                            <a
                              href={paperUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1 text-blue-600 hover:underline text-xs"
                            >
                              <ExternalLink size={12} /> View Paper
                            </a>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              —
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-destructive hover:text-destructive"
                            onClick={() => setDeleteId(e.examId)}
                            data-ocid={`exams.delete_button.${i + 1}`}
                          >
                            <Trash2 size={13} />
                          </Button>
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

      <AlertDialog
        open={deleteId !== null}
        onOpenChange={() => setDeleteId(null)}
      >
        <AlertDialogContent data-ocid="exams.delete.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Exam</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove this exam.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="exams.delete.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (deleteId) {
                  await deleteMut.mutateAsync(deleteId);
                  toast.success("Exam deleted");
                  setDeleteId(null);
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="exams.delete.confirm_button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
