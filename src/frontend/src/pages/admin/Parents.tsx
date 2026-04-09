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
import { Pencil, Plus, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useCreateParent,
  useDeleteParent,
  useParents,
  useStudents,
  useUpdateParent,
} from "../../hooks/useQueries";

interface ParentForm {
  name: string;
  email: string;
  phone: string;
  studentId: string;
}

const emptyForm: ParentForm = { name: "", email: "", phone: "", studentId: "" };

export default function Parents() {
  const { data: parents, isLoading } = useParents();
  const { data: students } = useStudents();
  const createMut = useCreateParent();
  const updateMut = useUpdateParent();
  const deleteMut = useDeleteParent();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<bigint | null>(null);
  const [form, setForm] = useState<ParentForm>(emptyForm);
  const [deleteId, setDeleteId] = useState<bigint | null>(null);

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (p: {
    id: bigint;
    name: string;
    email: string;
    phone: string;
    studentId: bigint;
  }) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      email: p.email,
      phone: p.phone,
      studentId: String(p.studentId),
    });
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.name || !form.email) {
      toast.error("Name and email are required");
      return;
    }
    const studentId = form.studentId ? BigInt(form.studentId) : BigInt(0);
    if (editingId !== null) {
      await updateMut.mutateAsync({
        id: editingId,
        name: form.name,
        email: form.email,
        phone: form.phone,
        studentId,
      });
      toast.success("Parent updated");
    } else {
      await createMut.mutateAsync({
        name: form.name,
        email: form.email,
        phone: form.phone,
        studentId,
      });
      toast.success("Parent added");
    }
    setDialogOpen(false);
    setForm(emptyForm);
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    await deleteMut.mutateAsync(deleteId);
    toast.success("Parent deleted");
    setDeleteId(null);
  };

  const getStudentName = (studentId: bigint) => {
    const s = students?.find((st) => st.id === studentId);
    return s ? `${s.name} (Grade ${s.grade})` : `Student #${String(studentId)}`;
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-4" data-ocid="parents.page">
      <Card className="rounded-xl border border-border shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Users size={16} /> Parents
          </CardTitle>
          <Button
            size="sm"
            onClick={openAdd}
            data-ocid="parents.add.open_modal_button"
          >
            <Plus size={14} className="mr-1" /> Add Parent
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Linked Student</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody data-ocid="parents.table">
                {(parents ?? []).length === 0 ? (
                  <TableRow data-ocid="parents.empty_state">
                    <TableCell
                      colSpan={5}
                      className="text-center text-muted-foreground py-10"
                    >
                      No parents found. Add a parent to get started.
                    </TableCell>
                  </TableRow>
                ) : (
                  (parents ?? []).map((p, i) => (
                    <TableRow
                      key={String(p.id)}
                      data-ocid={`parents.item.${i + 1}`}
                    >
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs flex-shrink-0">
                            {p.name.charAt(0).toUpperCase()}
                          </div>
                          {p.name}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{p.email}</TableCell>
                      <TableCell className="text-sm">
                        {p.phone || "—"}
                      </TableCell>
                      <TableCell>
                        {p.studentId > 0n ? (
                          <Badge variant="secondary" className="text-xs">
                            {getStudentName(p.studentId)}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground text-xs">
                            —
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => openEdit(p)}
                            data-ocid={`parents.edit_button.${i + 1}`}
                          >
                            <Pencil size={13} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-destructive hover:text-destructive"
                            onClick={() => setDeleteId(p.id)}
                            data-ocid={`parents.delete_button.${i + 1}`}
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
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent data-ocid="parents.dialog">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Edit Parent" : "Add Parent"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Name</Label>
              <Input
                data-ocid="parents.name.input"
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
                data-ocid="parents.email.input"
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((p) => ({ ...p, email: e.target.value }))
                }
                placeholder="Email address"
              />
            </div>
            <div>
              <Label>Phone</Label>
              <Input
                data-ocid="parents.phone.input"
                value={form.phone}
                onChange={(e) =>
                  setForm((p) => ({ ...p, phone: e.target.value }))
                }
                placeholder="+91-..."
              />
            </div>
            <div>
              <Label>Linked Student</Label>
              <Select
                value={form.studentId}
                onValueChange={(v) => setForm((p) => ({ ...p, studentId: v }))}
              >
                <SelectTrigger data-ocid="parents.student.select">
                  <SelectValue placeholder="Select linked student (optional)" />
                </SelectTrigger>
                <SelectContent>
                  {(students ?? []).map((s) => (
                    <SelectItem key={String(s.id)} value={String(s.id)}>
                      {s.name} — Grade {s.grade}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              data-ocid="parents.dialog.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={createMut.isPending || updateMut.isPending}
              data-ocid="parents.dialog.submit_button"
            >
              {createMut.isPending || updateMut.isPending
                ? "Saving..."
                : editingId
                  ? "Update"
                  : "Add Parent"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={deleteId !== null}
        onOpenChange={() => setDeleteId(null)}
      >
        <AlertDialogContent data-ocid="parents.delete.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Parent</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the parent record.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="parents.delete.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground"
              data-ocid="parents.delete.confirm_button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
