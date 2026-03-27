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
  phone?: string;
}

const emptyForm: StudentForm = {
  name: "",
  email: "",
  grade: "",
  classSection: "",
  phone: "",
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

  // Search & filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [filterGrade, setFilterGrade] = useState("all");
  const [filterClass, setFilterClass] = useState("all");
  const [showFilters, setShowFilters] = useState(false);

  // Phone map: student id -> phone
  const [phoneMap, setPhoneMap] = useState<Record<string, string>>(() => {
    try {
      return JSON.parse(localStorage.getItem("student_phones") ?? "{}");
    } catch {
      return {};
    }
  });

  // Photo state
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
      phone: phoneMap[String(s.id)] ?? "",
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
      // Save phone
      if (form.phone !== undefined) {
        const next = { ...phoneMap, [String(editingId)]: form.phone };
        setPhoneMap(next);
        localStorage.setItem("student_phones", JSON.stringify(next));
      }
      toast.success("Student updated");
    } else {
      const result = await addMut.mutateAsync(form);
      // Save phone for newly added student if id is returned
      if (result && form.phone) {
        const newId = String((result as { id?: bigint })?.id ?? "");
        if (newId) {
          const next = { ...phoneMap, [newId]: form.phone };
          setPhoneMap(next);
          localStorage.setItem("student_phones", JSON.stringify(next));
        }
      }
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

  // Derived filter options
  const uniqueGrades = (students ?? [])
    .map((s) => String(s.grade))
    .filter((v, i, a) => a.indexOf(v) === i)
    .sort();
  const uniqueClasses = (students ?? [])
    .map((s) => String(s.classSection))
    .filter((v, i, a) => a.indexOf(v) === i)
    .sort();

  // Filtered students
  const filteredStudents = (students ?? []).filter((s) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      s.grade.toLowerCase().includes(q) ||
      s.classSection.toLowerCase().includes(q);
    const matchesGrade = filterGrade === "all" || s.grade === filterGrade;
    const matchesClass =
      filterClass === "all" || s.classSection === filterClass;
    return matchesSearch && matchesGrade && matchesClass;
  });

  const clearFilters = () => {
    setSearchQuery("");
    setFilterGrade("all");
    setFilterClass("all");
  };

  const getExportData = () =>
    (students ?? []).map((s) => ({
      id: String(s.id),
      name: s.name,
      email: s.email,
      grade: s.grade,
      class: s.classSection,
      phone: phoneMap[String(s.id)] ?? "",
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
        { header: "Phone", key: "phone" },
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
        { header: "Phone", key: "phone" },
      ],
      getExportData(),
      "students.xls",
    );
  };

  const isPending = addMut.isPending || updateMut.isPending;

  const hasActiveFilters =
    searchQuery !== "" || filterGrade !== "all" || filterClass !== "all";

  return (
    <TooltipProvider>
      <div className="space-y-4" data-ocid="students.page">
        <Card className="rounded-xl border border-border shadow-xs">
          <CardHeader className="flex flex-col gap-3 pb-3">
            {/* Top row: title + actions */}
            <div className="flex flex-row items-center justify-between flex-wrap gap-2">
              <CardTitle className="text-base font-semibold">
                Students
              </CardTitle>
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
            </div>

            {/* Search row */}
            <div className="flex flex-wrap gap-2 items-center">
              <div className="relative flex-1 min-w-[200px]">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  data-ocid="students.search_input"
                  className="pl-9 h-9"
                  placeholder="Search by name, email, grade, class..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button
                variant={showFilters ? "secondary" : "outline"}
                size="sm"
                onClick={() => setShowFilters((v) => !v)}
                data-ocid="students.filter.toggle"
                className="gap-1.5"
              >
                <SlidersHorizontal size={14} />
                Filters
                {hasActiveFilters && (
                  <span className="ml-1 bg-primary text-primary-foreground rounded-full w-4 h-4 text-[10px] flex items-center justify-center">
                    {
                      [filterGrade !== "all", filterClass !== "all"].filter(
                        Boolean,
                      ).length
                    }
                  </span>
                )}
              </Button>
            </div>

            {/* Advanced filter panel */}
            {showFilters && (
              <div className="flex flex-wrap gap-3 items-end p-3 bg-muted/40 rounded-lg border border-border animate-in slide-in-from-top-2 duration-200">
                <div className="flex flex-col gap-1 min-w-[140px]">
                  <Label className="text-xs text-muted-foreground">Grade</Label>
                  <Select value={filterGrade} onValueChange={setFilterGrade}>
                    <SelectTrigger
                      className="h-8 text-sm"
                      data-ocid="students.grade.select"
                    >
                      <SelectValue placeholder="All Grades" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Grades</SelectItem>
                      {uniqueGrades.map((g) => (
                        <SelectItem key={g} value={g}>
                          Grade {g}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-1 min-w-[140px]">
                  <Label className="text-xs text-muted-foreground">
                    Class Section
                  </Label>
                  <Select value={filterClass} onValueChange={setFilterClass}>
                    <SelectTrigger
                      className="h-8 text-sm"
                      data-ocid="students.class.select"
                    >
                      <SelectValue placeholder="All Classes" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Classes</SelectItem>
                      {uniqueClasses.map((c) => (
                        <SelectItem key={c} value={c}>
                          Class {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  data-ocid="students.filter.cancel_button"
                  className="gap-1 text-muted-foreground hover:text-foreground"
                >
                  <X size={13} /> Clear
                </Button>
              </div>
            )}

            {/* Result count */}
            {hasActiveFilters && (
              <p className="text-xs text-muted-foreground">
                Showing {filteredStudents.length} of {(students ?? []).length}{" "}
                students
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
                  <TableHead>Grade</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody data-ocid="students.table">
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  </TableRow>
                ) : filteredStudents.length === 0 ? (
                  <TableRow data-ocid="students.empty_state">
                    <TableCell
                      colSpan={7}
                      className="text-center text-muted-foreground py-10"
                    >
                      {hasActiveFilters
                        ? "No students match your filters."
                        : "No students found. Add your first student!"}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredStudents.map((s, i) => (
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
                        <div className="flex gap-1 items-center">
                          {/* Call button */}
                          {phoneMap[String(s.id)] ? (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <a
                                  href={`tel:${phoneMap[String(s.id)]}`}
                                  data-ocid={`students.call_button.${i + 1}`}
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
                                <p>Call: {phoneMap[String(s.id)]}</p>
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
                                  data-ocid={`students.call_button.${i + 1}`}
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

          {/* Mobile card view */}
          <CardContent className="md:hidden px-3 pb-3">
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((n) => (
                  <Skeleton key={n} className="h-24 w-full rounded-lg" />
                ))}
              </div>
            ) : filteredStudents.length === 0 ? (
              <div
                className="text-center text-muted-foreground py-10"
                data-ocid="students.empty_state"
              >
                {hasActiveFilters
                  ? "No students match your filters."
                  : "No students found. Add your first student!"}
              </div>
            ) : (
              <div className="space-y-3" data-ocid="students.list">
                {filteredStudents.map((s, i) => (
                  <div
                    key={String(s.id)}
                    data-ocid={`students.item.${i + 1}`}
                    className="flex items-center gap-3 p-3 rounded-lg border border-border bg-background hover:bg-muted/30 transition-colors"
                  >
                    {/* Avatar */}
                    <div className="w-12 h-12 rounded-full overflow-hidden bg-slate-100 flex items-center justify-center shrink-0">
                      {photoMap[String(s.id)] ? (
                        <img
                          src={photoMap[String(s.id)]}
                          alt={s.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-sm font-bold text-slate-500">
                          {s.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{s.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {s.email}
                      </p>
                      <div className="flex gap-1.5 mt-1 flex-wrap">
                        <Badge variant="secondary" className="text-[10px] py-0">
                          Grade {s.grade}
                        </Badge>
                        <Badge variant="outline" className="text-[10px] py-0">
                          Class {s.classSection}
                        </Badge>
                        {phoneMap[String(s.id)] && (
                          <Badge
                            variant="outline"
                            className="text-[10px] py-0 text-green-600 border-green-200"
                          >
                            <Phone size={9} className="mr-0.5" />
                            {phoneMap[String(s.id)]}
                          </Badge>
                        )}
                      </div>
                    </div>
                    {/* Actions */}
                    <div className="flex gap-1 shrink-0">
                      {phoneMap[String(s.id)] ? (
                        <a
                          href={`tel:${phoneMap[String(s.id)]}`}
                          data-ocid={`students.call_button.${i + 1}`}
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
                          data-ocid={`students.call_button.${i + 1}`}
                        >
                          <Phone size={14} />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => openEdit(s)}
                        data-ocid={`students.edit_button.${i + 1}`}
                      >
                        <Pencil size={14} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => setDeleteId(s.id)}
                        data-ocid={`students.delete_button.${i + 1}`}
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
              <div>
                <Label>Phone Number</Label>
                <div className="relative">
                  <Phone
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    data-ocid="students.phone.input"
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
    </TooltipProvider>
  );
}
