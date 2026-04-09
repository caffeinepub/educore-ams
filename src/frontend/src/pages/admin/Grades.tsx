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
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import {
  Download,
  FileSpreadsheet,
  FileText,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Grade } from "../../backend";
import {
  useAddGrade,
  useCourses,
  useDeleteGrade,
  useGrades,
  useStudents,
  useUpdateGrade,
} from "../../hooks/useQueries";
import { exportToCSV } from "../../utils/csv";
import { exportToExcel } from "../../utils/excelExport";
import { exportToPDF } from "../../utils/pdfExport";

const LETTER_GRADES = [
  "A+",
  "A",
  "A-",
  "B+",
  "B",
  "B-",
  "C+",
  "C",
  "C-",
  "D+",
  "D",
  "F",
];

function letterColor(g: string) {
  if (g.startsWith("A")) return "bg-emerald-100 text-emerald-700";
  if (g.startsWith("B")) return "bg-blue-100 text-blue-700";
  if (g.startsWith("C")) return "bg-amber-100 text-amber-700";
  return "bg-red-100 text-red-700";
}

interface GradeForm {
  studentId: string;
  courseId: string;
  score: string;
  letterGrade: string;
  remarks: string;
  gradedAt: string;
}

const emptyForm: GradeForm = {
  studentId: "",
  courseId: "",
  score: "",
  letterGrade: "A",
  remarks: "",
  gradedAt: new Date().toISOString().split("T")[0],
};

export default function Grades() {
  const { data: grades, isLoading } = useGrades();
  const { data: students } = useStudents();
  const { data: courses } = useCourses();
  const addMut = useAddGrade();
  const updateMut = useUpdateGrade();
  const deleteMut = useDeleteGrade();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<bigint | null>(null);
  const [form, setForm] = useState<GradeForm>(emptyForm);
  const [deleteId, setDeleteId] = useState<bigint | null>(null);

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (g: Grade) => {
    setEditingId(g.gradeId);
    setForm({
      studentId: String(g.studentId),
      courseId: String(g.courseId),
      score: String(g.score),
      letterGrade: g.letterGrade,
      remarks: g.remarks,
      gradedAt: g.gradedAt,
    });
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.studentId || !form.courseId || !form.score) {
      toast.error("Student, course, and score are required");
      return;
    }
    const payload = {
      studentId: BigInt(form.studentId),
      courseId: BigInt(form.courseId),
      score: Number(form.score),
      letterGrade: form.letterGrade,
      remarks: form.remarks,
      gradedAt: form.gradedAt,
    };
    if (editingId !== null) {
      await updateMut.mutateAsync({ gradeId: editingId, ...payload });
      toast.success("Grade updated");
    } else {
      await addMut.mutateAsync(payload);
      toast.success("Grade added");
    }
    setDialogOpen(false);
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    await deleteMut.mutateAsync(deleteId);
    toast.success("Grade deleted");
    setDeleteId(null);
  };

  const getExportData = () =>
    (grades ?? []).map((g) => ({
      gradeId: String(g.gradeId),
      student:
        students?.find((s) => s.id === g.studentId)?.name ??
        String(g.studentId),
      course:
        courses?.find((c) => c.courseId === g.courseId)?.title ??
        String(g.courseId),
      score: g.score,
      letterGrade: g.letterGrade,
      remarks: g.remarks,
      gradedAt: g.gradedAt,
    }));

  const EXPORT_COLS = [
    { header: "Student", key: "student" },
    { header: "Course", key: "course" },
    { header: "Score", key: "score" },
    { header: "Grade", key: "letterGrade" },
    { header: "Remarks", key: "remarks" },
    { header: "Date", key: "gradedAt" },
  ];

  const handleExportCSV = () => exportToCSV(getExportData(), "grades.csv");
  const handleExportPDF = () =>
    exportToPDF("Grade Records", EXPORT_COLS, getExportData(), "grades.pdf");
  const handleExportExcel = () =>
    exportToExcel(EXPORT_COLS, getExportData(), "grades.xls");

  const isPending = addMut.isPending || updateMut.isPending;

  return (
    <div className="space-y-4" data-ocid="grades.page">
      <Card className="rounded-xl border border-border shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
          <CardTitle className="text-base font-semibold">
            Grade Management
          </CardTitle>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              data-ocid="grades.export.button"
            >
              <Download size={14} className="mr-1" /> CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportPDF}
              data-ocid="grades.exportpdf.button"
            >
              <FileText size={14} className="mr-1" /> PDF
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportExcel}
              data-ocid="grades.exportexcel.button"
            >
              <FileSpreadsheet size={14} className="mr-1" /> Excel
            </Button>
            <Button
              size="sm"
              onClick={openAdd}
              data-ocid="grades.add.open_modal_button"
            >
              <Plus size={14} className="mr-1" /> Add Grade
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead>Remarks</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody data-ocid="grades.table">
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  </TableRow>
                ) : grades?.length === 0 ? (
                  <TableRow data-ocid="grades.empty_state">
                    <TableCell
                      colSpan={7}
                      className="text-center text-muted-foreground py-10"
                    >
                      No grades yet. Add the first grade!
                    </TableCell>
                  </TableRow>
                ) : (
                  grades?.map((g, i) => {
                    const student = students?.find((s) => s.id === g.studentId);
                    const course = courses?.find(
                      (c) => c.courseId === g.courseId,
                    );
                    return (
                      <TableRow
                        key={String(g.gradeId)}
                        data-ocid={`grades.item.${i + 1}`}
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
                        <TableCell className="text-sm text-muted-foreground max-w-[140px] truncate">
                          {g.remarks}
                        </TableCell>
                        <TableCell>{g.gradedAt}</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              onClick={() => openEdit(g)}
                              data-ocid={`grades.edit_button.${i + 1}`}
                            >
                              <Pencil size={13} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-destructive hover:text-destructive"
                              onClick={() => setDeleteId(g.gradeId)}
                              data-ocid={`grades.delete_button.${i + 1}`}
                            >
                              <Trash2 size={13} />
                            </Button>
                          </div>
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent data-ocid="grades.dialog">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Grade" : "Add Grade"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Student</Label>
              <Select
                value={form.studentId}
                onValueChange={(v) => setForm((p) => ({ ...p, studentId: v }))}
              >
                <SelectTrigger data-ocid="grades.student.select">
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
              <Label>Course</Label>
              <Select
                value={form.courseId}
                onValueChange={(v) => setForm((p) => ({ ...p, courseId: v }))}
              >
                <SelectTrigger data-ocid="grades.course.select">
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
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Score (%)</Label>
                <Input
                  data-ocid="grades.score.input"
                  type="number"
                  min="0"
                  max="100"
                  value={form.score}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, score: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label>Letter Grade</Label>
                <Select
                  value={form.letterGrade}
                  onValueChange={(v) =>
                    setForm((p) => ({ ...p, letterGrade: v }))
                  }
                >
                  <SelectTrigger data-ocid="grades.letter.select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LETTER_GRADES.map((g) => (
                      <SelectItem key={g} value={g}>
                        {g}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Remarks</Label>
              <Textarea
                data-ocid="grades.remarks.textarea"
                value={form.remarks}
                onChange={(e) =>
                  setForm((p) => ({ ...p, remarks: e.target.value }))
                }
                placeholder="Optional remarks"
                rows={2}
              />
            </div>
            <div>
              <Label>Date</Label>
              <Input
                data-ocid="grades.date.input"
                type="date"
                value={form.gradedAt}
                onChange={(e) =>
                  setForm((p) => ({ ...p, gradedAt: e.target.value }))
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              data-ocid="grades.dialog.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isPending}
              data-ocid="grades.dialog.submit_button"
            >
              {isPending ? "Saving..." : editingId ? "Update" : "Add Grade"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={deleteId !== null}
        onOpenChange={() => setDeleteId(null)}
      >
        <AlertDialogContent data-ocid="grades.delete.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Grade</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this grade record.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="grades.delete.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="grades.delete.confirm_button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
