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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Download,
  FileSpreadsheet,
  FileText,
  Pencil,
  Phone,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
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
  phone?: string;
}
const emptyForm: TeacherForm = { name: "", email: "", subject: "", phone: "" };

export default function Teachers() {
  const { data: teachers, isLoading } = useTeachers();
  const addMut = useAddTeacher();
  const updateMut = useUpdateTeacher();
  const deleteMut = useDeleteTeacher();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<bigint | null>(null);
  const [form, setForm] = useState<TeacherForm>(emptyForm);
  const [deleteId, setDeleteId] = useState<bigint | null>(null);

  // Search & filter
  const [searchQuery, setSearchQuery] = useState("");
  const [filterSubject, setFilterSubject] = useState("all");
  const [showFilters, setShowFilters] = useState(false);

  // Phone map
  const [phoneMap, setPhoneMap] = useState<Record<string, string>>(() => {
    try {
      return JSON.parse(localStorage.getItem("teacher_phones") ?? "{}");
    } catch {
      return {};
    }
  });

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
    setForm({
      name: t.name,
      email: t.email,
      subject: t.subject,
      phone: phoneMap[String(t.id)] ?? "",
    });
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.name || !form.email) {
      toast.error("Name and email required");
      return;
    }
    if (editingId !== null) {
      await updateMut.mutateAsync({ id: editingId, ...form });
      if (form.phone !== undefined) {
        const next = { ...phoneMap, [String(editingId)]: form.phone };
        setPhoneMap(next);
        localStorage.setItem("teacher_phones", JSON.stringify(next));
      }
      toast.success("Teacher updated");
    } else {
      const result = await addMut.mutateAsync(form);
      if (result && form.phone) {
        const newId = String((result as { id?: bigint })?.id ?? "");
        if (newId) {
          const next = { ...phoneMap, [newId]: form.phone };
          setPhoneMap(next);
          localStorage.setItem("teacher_phones", JSON.stringify(next));
        }
      }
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

  // Derived
  const uniqueSubjects = (teachers ?? [])
    .map((t) => String(t.subject))
    .filter((v, i, a) => a.indexOf(v) === i)
    .sort();

  const filteredTeachers = (teachers ?? []).filter((t) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      t.name.toLowerCase().includes(q) ||
      t.email.toLowerCase().includes(q) ||
      t.subject.toLowerCase().includes(q);
    const matchesSubject =
      filterSubject === "all" || t.subject === filterSubject;
    return matchesSearch && matchesSubject;
  });

  const clearFilters = () => {
    setSearchQuery("");
    setFilterSubject("all");
  };

  const hasActiveFilters = searchQuery !== "" || filterSubject !== "all";

  const getExportData = () =>
    (teachers ?? []).map((t) => ({
      id: String(t.id),
      name: t.name,
      email: t.email,
      subject: t.subject,
      phone: phoneMap[String(t.id)] ?? "",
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
        { header: "Phone", key: "phone" },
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
        { header: "Phone", key: "phone" },
      ],
      getExportData(),
      "teachers.xls",
    );

  const isPending = addMut.isPending || updateMut.isPending;

  return (
    <TooltipProvider>
      <div className="space-y-4" data-ocid="teachers.page">
        <Card className="rounded-xl border border-border shadow-xs">
          <CardHeader className="flex flex-col gap-3 pb-3">
            {/* Top row */}
            <div className="flex flex-row items-center justify-between flex-wrap gap-2">
              <CardTitle className="text-base font-semibold">
                Teachers
              </CardTitle>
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
            </div>

            {/* Search row */}
            <div className="flex flex-wrap gap-2 items-center">
              <div className="relative flex-1 min-w-[200px]">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  data-ocid="teachers.search_input"
                  className="pl-9 h-9"
                  placeholder="Search by name, email, subject..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button
                variant={showFilters ? "secondary" : "outline"}
                size="sm"
                onClick={() => setShowFilters((v) => !v)}
                data-ocid="teachers.filter.toggle"
                className="gap-1.5"
              >
                <SlidersHorizontal size={14} />
                Filters
                {filterSubject !== "all" && (
                  <span className="ml-1 bg-primary text-primary-foreground rounded-full w-4 h-4 text-[10px] flex items-center justify-center">
                    1
                  </span>
                )}
              </Button>
            </div>

            {/* Advanced filter panel */}
            {showFilters && (
              <div className="flex flex-wrap gap-3 items-end p-3 bg-muted/40 rounded-lg border border-border animate-in slide-in-from-top-2 duration-200">
                <div className="flex flex-col gap-1 min-w-[160px]">
                  <Label className="text-xs text-muted-foreground">
                    Subject
                  </Label>
                  <Select
                    value={filterSubject}
                    onValueChange={setFilterSubject}
                  >
                    <SelectTrigger
                      className="h-8 text-sm"
                      data-ocid="teachers.subject.select"
                    >
                      <SelectValue placeholder="All Subjects" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Subjects</SelectItem>
                      {uniqueSubjects.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  data-ocid="teachers.filter.cancel_button"
                  className="gap-1 text-muted-foreground hover:text-foreground"
                >
                  <X size={13} /> Clear
                </Button>
              </div>
            )}

            {hasActiveFilters && (
              <p className="text-xs text-muted-foreground">
                Showing {filteredTeachers.length} of {(teachers ?? []).length}{" "}
                teachers
              </p>
            )}
          </CardHeader>

          {/* Desktop table */}
          <CardContent className="p-0 hidden md:block">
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
                    <TableCell colSpan={6}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  </TableRow>
                ) : filteredTeachers.length === 0 ? (
                  <TableRow data-ocid="teachers.empty_state">
                    <TableCell
                      colSpan={6}
                      className="text-center text-muted-foreground py-10"
                    >
                      {hasActiveFilters
                        ? "No teachers match your filters."
                        : "No teachers found."}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTeachers.map((t, i) => (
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
                        <div className="flex gap-1 items-center">
                          {phoneMap[String(t.id)] ? (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <a
                                  href={`tel:${phoneMap[String(t.id)]}`}
                                  data-ocid={`teachers.call_button.${i + 1}`}
                                >
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-7 w-7 text-green-600 hover:text-green-700 hover:bg-green-50"
                                    type="button"
                                    asChild
                                  >
                                    <span>
                                      <Phone size={13} />
                                    </span>
                                  </Button>
                                </a>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Call: {phoneMap[String(t.id)]}</p>
                              </TooltipContent>
                            </Tooltip>
                          ) : (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7 text-muted-foreground/40 cursor-not-allowed"
                                  disabled
                                  data-ocid={`teachers.call_button.${i + 1}`}
                                >
                                  <Phone size={13} />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>No phone number</p>
                              </TooltipContent>
                            </Tooltip>
                          )}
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

          {/* Mobile card view */}
          <CardContent className="md:hidden px-3 pb-3">
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((n) => (
                  <Skeleton key={n} className="h-24 w-full rounded-lg" />
                ))}
              </div>
            ) : filteredTeachers.length === 0 ? (
              <div
                className="text-center text-muted-foreground py-10"
                data-ocid="teachers.empty_state"
              >
                {hasActiveFilters
                  ? "No teachers match your filters."
                  : "No teachers found."}
              </div>
            ) : (
              <div className="space-y-3" data-ocid="teachers.list">
                {filteredTeachers.map((t, i) => (
                  <div
                    key={String(t.id)}
                    data-ocid={`teachers.item.${i + 1}`}
                    className="flex items-center gap-3 p-3 rounded-lg border border-border bg-background hover:bg-muted/30 transition-colors"
                  >
                    <div className="w-12 h-12 rounded-full overflow-hidden bg-slate-100 flex items-center justify-center shrink-0">
                      {photoMap[String(t.id)] ? (
                        <img
                          src={photoMap[String(t.id)]}
                          alt={t.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-sm font-bold text-slate-500">
                          {t.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{t.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {t.email}
                      </p>
                      <div className="flex gap-1.5 mt-1 flex-wrap">
                        <Badge variant="secondary" className="text-[10px] py-0">
                          {t.subject}
                        </Badge>
                        {phoneMap[String(t.id)] && (
                          <Badge
                            variant="outline"
                            className="text-[10px] py-0 text-green-600 border-green-200"
                          >
                            <Phone size={9} className="mr-0.5" />
                            {phoneMap[String(t.id)]}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      {phoneMap[String(t.id)] ? (
                        <a
                          href={`tel:${phoneMap[String(t.id)]}`}
                          data-ocid={`teachers.call_button.${i + 1}`}
                        >
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                            type="button"
                            asChild
                          >
                            <span>
                              <Phone size={14} />
                            </span>
                          </Button>
                        </a>
                      ) : (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground/40"
                          disabled
                          title="No phone number"
                          data-ocid={`teachers.call_button.${i + 1}`}
                        >
                          <Phone size={14} />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => openEdit(t)}
                        data-ocid={`teachers.edit_button.${i + 1}`}
                      >
                        <Pencil size={14} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => setDeleteId(t.id)}
                        data-ocid={`teachers.delete_button.${i + 1}`}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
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
              <div>
                <Label>Phone Number</Label>
                <div className="relative">
                  <Phone
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    data-ocid="teachers.phone.input"
                    type="tel"
                    value={form.phone ?? ""}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, phone: e.target.value }))
                    }
                    placeholder="e.g. +91 98765 43210"
                    className="pl-9"
                  />
                </div>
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
    </TooltipProvider>
  );
}
