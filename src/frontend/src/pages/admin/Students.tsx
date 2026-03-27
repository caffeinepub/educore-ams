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
  Download,
  FileSpreadsheet,
  FileText,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import {
  useAddStudent,
  useDeleteStudent,
  useStudents,
  useUpdateStudent,
} from "../../hooks/useQueries";
import { exportToCSV } from "../../utils/csv";
import { exportToExcel } from "../../utils/excelExport";
import { exportToPDF } from "../../utils/pdfExport";

interface StudentForm {
  name: string;
  email: string;
  grade: string;
  classSection: string;
}

const emptyForm: StudentForm = {
  name: "",
  email: "",
  grade: "",
  classSection: "",
};

export default function Students() {
  const { data: students, isLoading } = useStudents();
  const addMut = useAddStudent();
  const updateMut = useUpdateStudent();
  const deleteMut = useDeleteStudent();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<bigint | null>(null);
  const [form, setForm] = useState<StudentForm>(emptyForm);
  const [deleteId, setDeleteId] = useState<bigint | null>(null);
  // Photo state: maps student ID -> data URL (client-side only)
  const [photoMap, setPhotoMap] = useState<Record<string, string>>(() => {
    try {
      return JSON.parse(localStorage.getItem("student_photos") ?? "{}");
    } catch {
      return {};
    }
  });
  const photoInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      if (editingId !== null) {
        const key = String(editingId);
        setPhotoMap((prev) => {
          const next = { ...prev, [key]: dataUrl };
          localStorage.setItem("student_photos", JSON.stringify(next));
          return next;
        });
      }
      toast.success("Photo uploaded");
    };
    reader.readAsDataURL(file);
  };

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (s: {
    id: bigint;
    name: string;
    email: string;
    grade: string;
    classSection: string;
  }) => {
    setEditingId(s.id);
    setForm({
      name: s.name,
      email: s.email,
      grade: s.grade,
      classSection: s.classSection,
    });
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.name || !form.email) {
      toast.error("Name and email are required");
      return;
    }
    if (editingId !== null) {
      await updateMut.mutateAsync({ id: editingId, ...form });
      toast.success("Student updated");
    } else {
      await addMut.mutateAsync(form);
      toast.success("Student added");
    }
    setDialogOpen(false);
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    await deleteMut.mutateAsync(deleteId);
    toast.success("Student deleted");
    setDeleteId(null);
  };

  const getExportData = () =>
    (students ?? []).map((s) => ({
      id: String(s.id),
      name: s.name,
      email: s.email,
      grade: s.grade,
      class: s.classSection,
    }));

  const handleExportCSV = () => {
    exportToCSV(getExportData(), "students.csv");
  };

  const handleExportPDF = () => {
    exportToPDF(
      "Students List",
      [
        { header: "ID", key: "id" },
        { header: "Name", key: "name" },
        { header: "Email", key: "email" },
        { header: "Grade", key: "grade" },
        { header: "Class", key: "class" },
      ],
      getExportData(),
      "students.pdf",
    );
  };

  const handleExportExcel = () => {
    exportToExcel(
      [
        { header: "ID", key: "id" },
        { header: "Name", key: "name" },
        { header: "Email", key: "email" },
        { header: "Grade", key: "grade" },
        { header: "Class", key: "class" },
      ],
      getExportData(),
      "students.xls",
    );
  };

  const isPending = addMut.isPending || updateMut.isPending;

  return (
    <div className="space-y-4" data-ocid="students.page">
      <Card className="rounded-xl border border-border shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
          <CardTitle className="text-base font-semibold">Students</CardTitle>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              data-ocid="students.export.button"
            >
              <Download size={14} className="mr-1" /> CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportPDF}
              data-ocid="students.exportpdf.button"
            >
              <FileText size={14} className="mr-1" /> PDF
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportExcel}
              data-ocid="students.exportexcel.button"
            >
              <FileSpreadsheet size={14} className="mr-1" /> Excel
            </Button>
            <Button
              size="sm"
              onClick={openAdd}
              data-ocid="students.add_student.open_modal_button"
            >
              <Plus size={14} className="mr-1" /> Add Student
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Photo</TableHead>
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Grade</TableHead>
                <TableHead>Class</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody data-ocid="students.table">
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6}>
                    <Skeleton className="h-4 w-full" />
                  </TableCell>
                </TableRow>
              ) : students?.length === 0 ? (
                <TableRow data-ocid="students.empty_state">
                  <TableCell
                    colSpan={6}
                    className="text-center text-muted-foreground py-10"
                  >
                    No students found. Add your first student!
                  </TableCell>
                </TableRow>
              ) : (
                students?.map((s, i) => (
                  <TableRow
                    key={String(s.id)}
                    data-ocid={`students.item.${i + 1}`}
                  >
                    <TableCell>
                      <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-100 flex items-center justify-center">
                        {photoMap[String(s.id)] ? (
                          <img
                            src={photoMap[String(s.id)]}
                            alt={s.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-xs font-bold text-slate-500">
                            {s.name.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs">
                      #{String(s.id)}
                    </TableCell>
                    <TableCell className="font-medium">{s.name}</TableCell>
                    <TableCell>{s.email}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">Grade {s.grade}</Badge>
                    </TableCell>
                    <TableCell>Class {s.classSection}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => openEdit(s)}
                          data-ocid={`students.edit_button.${i + 1}`}
                        >
                          <Pencil size={13} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive hover:text-destructive"
                          onClick={() => setDeleteId(s.id)}
                          data-ocid={`students.delete_button.${i + 1}`}
                        >
                          <Trash2 size={13} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent data-ocid="students.dialog">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Edit Student" : "Add Student"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Name</Label>
              <Input
                data-ocid="students.name.input"
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="Full name"
              />
            </div>
            <div>
              <Label>Email</Label>
              <Input
                data-ocid="students.email.input"
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((p) => ({ ...p, email: e.target.value }))
                }
                placeholder="Email address"
              />
            </div>
            <div className="space-y-2">
              <Label>Profile Photo</Label>
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-100 border border-border flex items-center justify-center">
                  {editingId !== null && photoMap[String(editingId)] ? (
                    <img
                      src={photoMap[String(editingId)]}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-slate-400 text-xs">Photo</span>
                  )}
                </div>
                <div>
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handlePhotoChange}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => photoInputRef.current?.click()}
                    disabled={editingId === null}
                    data-ocid="students.photo.upload_button"
                  >
                    {editingId === null
                      ? "Save first to upload photo"
                      : "Upload Photo"}
                  </Button>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Grade</Label>
                <Input
                  data-ocid="students.grade.input"
                  value={form.grade}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, grade: e.target.value }))
                  }
                  placeholder="e.g. 10"
                />
              </div>
              <div>
                <Label>Class Section</Label>
                <Input
                  data-ocid="students.class.input"
                  value={form.classSection}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, classSection: e.target.value }))
                  }
                  placeholder="e.g. A"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              data-ocid="students.dialog.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isPending}
              data-ocid="students.dialog.submit_button"
            >
              {isPending ? "Saving..." : editingId ? "Update" : "Add Student"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={deleteId !== null}
        onOpenChange={() => setDeleteId(null)}
      >
        <AlertDialogContent data-ocid="students.delete.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Student</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the student record.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="students.delete.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="students.delete.confirm_button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
