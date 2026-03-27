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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Pencil, Plus, Trash2, Users } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

interface Parent {
  id: number;
  name: string;
  email: string;
  phone: string;
  childName: string;
  grade: string;
  photoUrl?: string;
}

const SEED_PARENTS: Parent[] = [
  {
    id: 1,
    name: "Ramesh Kumar",
    email: "ramesh.kumar@example.com",
    phone: "+91-9876543210",
    childName: "Alice Johnson",
    grade: "10",
  },
  {
    id: 2,
    name: "Sunita Sharma",
    email: "sunita.sharma@example.com",
    phone: "+91-9876543211",
    childName: "Bob Smith",
    grade: "11",
  },
  {
    id: 3,
    name: "Prakash Verma",
    email: "prakash.verma@example.com",
    phone: "+91-9876543212",
    childName: "Carol White",
    grade: "9",
  },
];

interface ParentForm {
  name: string;
  email: string;
  phone: string;
  childName: string;
  grade: string;
}

const emptyForm: ParentForm = {
  name: "",
  email: "",
  phone: "",
  childName: "",
  grade: "",
};

export default function Parents() {
  const [parents, setParents] = useState<Parent[]>(SEED_PARENTS);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ParentForm>(emptyForm);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [photoMap, setPhotoMap] = useState<Record<string, string>>(() => {
    try {
      return JSON.parse(localStorage.getItem("parent_photos") ?? "{}");
    } catch {
      return {};
    }
  });
  const photoInputRef = useRef<HTMLInputElement>(null);

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (p: Parent) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      email: p.email,
      phone: p.phone,
      childName: p.childName,
      grade: p.grade,
    });
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!form.name || !form.email) {
      toast.error("Name and email are required");
      return;
    }
    if (editingId !== null) {
      setParents((prev) =>
        prev.map((p) => (p.id === editingId ? { ...p, ...form } : p)),
      );
      toast.success("Parent updated");
    } else {
      const newId = Math.max(...parents.map((p) => p.id), 0) + 1;
      setParents((prev) => [...prev, { id: newId, ...form }]);
      toast.success("Parent added");
    }
    setDialogOpen(false);
  };

  const handleDelete = () => {
    if (deleteId === null) return;
    setParents((prev) => prev.filter((p) => p.id !== deleteId));
    toast.success("Parent deleted");
    setDeleteId(null);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      if (editingId !== null) {
        setPhotoMap((prev) => {
          const next = { ...prev, [String(editingId)]: dataUrl };
          localStorage.setItem("parent_photos", JSON.stringify(next));
          return next;
        });
        toast.success("Photo uploaded");
      }
    };
    reader.readAsDataURL(file);
  };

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
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Photo</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Child</TableHead>
                <TableHead>Grade</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody data-ocid="parents.table">
              {parents.length === 0 ? (
                <TableRow data-ocid="parents.empty_state">
                  <TableCell
                    colSpan={7}
                    className="text-center text-muted-foreground py-10"
                  >
                    No parents found.
                  </TableCell>
                </TableRow>
              ) : (
                parents.map((p, i) => (
                  <TableRow key={p.id} data-ocid={`parents.item.${i + 1}`}>
                    <TableCell>
                      <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-100 flex items-center justify-center">
                        {photoMap[String(p.id)] ? (
                          <img
                            src={photoMap[String(p.id)]}
                            alt={p.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-xs font-bold text-slate-500">
                            {p.name.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell>{p.email}</TableCell>
                    <TableCell>{p.phone}</TableCell>
                    <TableCell>{p.childName}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">Grade {p.grade}</Badge>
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
                    data-ocid="parents.photo.upload_button"
                  >
                    {editingId === null
                      ? "Save first to upload"
                      : "Upload Photo"}
                  </Button>
                </div>
              </div>
            </div>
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
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Child's Name</Label>
                <Input
                  data-ocid="parents.childname.input"
                  value={form.childName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, childName: e.target.value }))
                  }
                  placeholder="Child name"
                />
              </div>
              <div>
                <Label>Grade</Label>
                <Input
                  data-ocid="parents.grade.input"
                  value={form.grade}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, grade: e.target.value }))
                  }
                  placeholder="e.g. 10"
                />
              </div>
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
              data-ocid="parents.dialog.submit_button"
            >
              {editingId ? "Update" : "Add Parent"}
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
