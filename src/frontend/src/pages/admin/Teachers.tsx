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
  useAddTeacher,
  useDeleteTeacher,
  useTeachers,
  useUpdateTeacher,
} from "../../hooks/useQueries";
import { exportToCSV } from "../../utils/csv";
import { exportToExcel } from "../../utils/excelExport";
import { exportToPDF } from "../../utils/pdfExport";

interface TeacherForm {
  name: string;
  email: string;
  subject: string;
}
const emptyForm: TeacherForm = { name: "", email: "", subject: "" };

export default function Teachers() {
  const { data: teachers, isLoading } = useTeachers();
  const addMut = useAddTeacher();
  const updateMut = useUpdateTeacher();
  const deleteMut = useDeleteTeacher();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<bigint | null>(null);
  const [form, setForm] = useState<TeacherForm>(emptyForm);
  const [deleteId, setDeleteId] = useState<bigint | null>(null);
  const [photoMap, setPhotoMap] = useState<Record<string, string>>(() => {
    try {
      return JSON.parse(localStorage.getItem("teacher_photos") ?? "{}");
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
        setPhotoMap((prev) => {
          const next = { ...prev, [String(editingId)]: dataUrl };
          localStorage.setItem("teacher_photos", JSON.stringify(next));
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
  const openEdit = (t: {
    id: bigint;
    name: string;
    email: string;
    subject: string;
  }) => {
    setEditingId(t.id);
    setForm({ name: t.name, email: t.email, subject: t.subject });
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.name || !form.email) {
      toast.error("Name and email required");
      return;
    }
    if (editingId !== null) {
      await updateMut.mutateAsync({ id: editingId, ...form });
      toast.success("Teacher updated");
    } else {
      await addMut.mutateAsync(form);
      toast.success("Teacher added");
    }
    setDialogOpen(false);
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    await deleteMut.mutateAsync(deleteId);
    toast.success("Teacher deleted");
    setDeleteId(null);
  };

  const getExportData = () =>
    (teachers ?? []).map((t) => ({
      id: String(t.id),
      name: t.name,
      email: t.email,
      subject: t.subject,
    }));

  const handleExportCSV = () => exportToCSV(getExportData(), "teachers.csv");
  const handleExportPDF = () =>
    exportToPDF(
      "Teachers List",
      [
        { header: "ID", key: "id" },
        { header: "Name", key: "name" },
        { header: "Email", key: "email" },
        { header: "Subject", key: "subject" },
      ],
      getExportData(),
      "teachers.pdf",
    );
  const handleExportExcel = () =>
    exportToExcel(
      [
        { header: "ID", key: "id" },
        { header: "Name", key: "name" },
        { header: "Email", key: "email" },
        { header: "Subject", key: "subject" },
      ],
      getExportData(),
      "teachers.xls",
    );

  const isPending = addMut.isPending || updateMut.isPending;

  return (
    <div className="space-y-4" data-ocid="teachers.page">
      <Card className="rounded-xl border border-border shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
          <CardTitle className="text-base font-semibold">Teachers</CardTitle>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              data-ocid="teachers.export.button"
            >
              <Download size={14} className="mr-1" /> CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportPDF}
              data-ocid="teachers.exportpdf.button"
            >
              <FileText size={14} className="mr-1" /> PDF
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportExcel}
              data-ocid="teachers.exportexcel.button"
            >
              <FileSpreadsheet size={14} className="mr-1" /> Excel
            </Button>
            <Button
              size="sm"
              onClick={openAdd}
              data-ocid="teachers.add_teacher.open_modal_button"
            >
              <Plus size={14} className="mr-1" /> Add Teacher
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
                <TableHead>Subject</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody data-ocid="teachers.table">
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5}>
                    <Skeleton className="h-4 w-full" />
                  </TableCell>
                </TableRow>
              ) : teachers?.length === 0 ? (
                <TableRow data-ocid="teachers.empty_state">
                  <TableCell
                    colSpan={5}
                    className="text-center text-muted-foreground py-10"
                  >
                    No teachers found.
                  </TableCell>
                </TableRow>
              ) : (
                teachers?.map((t, i) => (
                  <TableRow
                    key={String(t.id)}
                    data-ocid={`teachers.item.${i + 1}`}
                  >
                    <TableCell>
                      <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-100 flex items-center justify-center">
                        {photoMap[String(t.id)] ? (
                          <img
                            src={photoMap[String(t.id)]}
                            alt={t.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-xs font-bold text-slate-500">
                            {t.name.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs">
                      #{String(t.id)}
                    </TableCell>
                    <TableCell className="font-medium">{t.name}</TableCell>
                    <TableCell>{t.email}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{t.subject}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => openEdit(t)}
                          data-ocid={`teachers.edit_button.${i + 1}`}
                        >
                          <Pencil size={13} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive hover:text-destructive"
                          onClick={() => setDeleteId(t.id)}
                          data-ocid={`teachers.delete_button.${i + 1}`}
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
        <DialogContent data-ocid="teachers.dialog">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Edit Teacher" : "Add Teacher"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Name</Label>
              <Input
                data-ocid="teachers.name.input"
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
                data-ocid="teachers.email.input"
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((p) => ({ ...p, email: e.target.value }))
                }
                placeholder="Email address"
              />
            </div>
            <div>
              <Label>Subject</Label>
              <Input
                data-ocid="teachers.subject.input"
                value={form.subject}
                onChange={(e) =>
                  setForm((p) => ({ ...p, subject: e.target.value }))
                }
                placeholder="e.g. Mathematics"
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
                    data-ocid="teachers.photo.upload_button"
                  >
                    {editingId === null
                      ? "Save first to upload photo"
                      : "Upload Photo"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              data-ocid="teachers.dialog.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isPending}
              data-ocid="teachers.dialog.submit_button"
            >
              {isPending ? "Saving..." : editingId ? "Update" : "Add Teacher"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={deleteId !== null}
        onOpenChange={() => setDeleteId(null)}
      >
        <AlertDialogContent data-ocid="teachers.delete.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Teacher</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the teacher record.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="teachers.delete.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="teachers.delete.confirm_button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
