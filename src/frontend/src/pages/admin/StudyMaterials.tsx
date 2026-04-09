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
import { Textarea } from "@/components/ui/textarea";
import {
  ExternalLink,
  FileText,
  Link,
  Plus,
  Trash2,
  Video,
} from "lucide-react";
import type React from "react";
import { useState } from "react";
import { toast } from "sonner";
import type { Role } from "../../App";
import type { Variant_pdf_video_link_document } from "../../backend.d";
import {
  useAddStudyMaterial,
  useCourses,
  useDeleteStudyMaterial,
  useStudyMaterials,
  useTeachers,
} from "../../hooks/useQueries";

type ResourceType = Variant_pdf_video_link_document;

const TYPE_CONFIG: Record<
  string,
  { label: string; icon: React.ElementType; cls: string }
> = {
  pdf: { label: "PDF", icon: FileText, cls: "bg-red-100 text-red-700" },
  video: { label: "Video", icon: Video, cls: "bg-blue-100 text-blue-700" },
  link: { label: "Link", icon: Link, cls: "bg-emerald-100 text-emerald-700" },
  document_: {
    label: "Document",
    icon: FileText,
    cls: "bg-muted text-muted-foreground",
  },
};

const RESOURCE_TYPES: Array<{ value: string; label: string }> = [
  { value: "pdf", label: "PDF" },
  { value: "video", label: "Video" },
  { value: "link", label: "Link" },
  { value: "document_", label: "Document" },
];

interface Props {
  role: Role | "Parent";
  linkedId?: bigint;
}

export default function StudyMaterials({ role, linkedId }: Props) {
  const { data: materials } = useStudyMaterials();
  const { data: courses } = useCourses();
  const { data: teachers } = useTeachers();
  const addMut = useAddStudyMaterial();
  const deleteMut = useDeleteStudyMaterial();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<bigint | null>(null);
  const [filterCourse, setFilterCourse] = useState("all");
  const [form, setForm] = useState({
    courseId: "",
    title: "",
    description: "",
    resourceUrl: "",
    resourceType: "link",
    uploadedBy: "",
  });

  const isAdmin = role === "Admin";
  const isTeacher = role === "Teacher";
  const canEdit = isAdmin || isTeacher;

  const filtered = (materials ?? []).filter(
    (m) => filterCourse === "all" || String(m.courseId) === filterCourse,
  );

  const getCourseTitle = (id: bigint) =>
    courses?.find((c) => c.courseId === id)?.title ?? `Course #${String(id)}`;

  const handleAdd = async () => {
    if (!form.courseId || !form.title || !form.resourceUrl) {
      toast.error("Course, title, and URL are required");
      return;
    }
    const uploaderId = form.uploadedBy
      ? BigInt(form.uploadedBy)
      : (linkedId ?? BigInt(1));
    await addMut.mutateAsync({
      courseId: BigInt(form.courseId),
      title: form.title,
      description: form.description,
      resourceUrl: form.resourceUrl,
      resourceType: form.resourceType as ResourceType,
      uploadedBy: uploaderId,
    });
    toast.success("Study material added");
    setDialogOpen(false);
    setForm({
      courseId: "",
      title: "",
      description: "",
      resourceUrl: "",
      resourceType: "link",
      uploadedBy: "",
    });
  };

  return (
    <div className="space-y-4" data-ocid="materials.page">
      <Card className="rounded-xl border border-border shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
          <CardTitle className="text-base font-semibold">
            Study Materials
          </CardTitle>
          <div className="flex items-center gap-2">
            <Select value={filterCourse} onValueChange={setFilterCourse}>
              <SelectTrigger
                className="w-36"
                data-ocid="materials.filter.select"
              >
                <SelectValue placeholder="All Courses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Courses</SelectItem>
                {(courses ?? []).map((c) => (
                  <SelectItem
                    key={String(c.courseId)}
                    value={String(c.courseId)}
                  >
                    {c.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {canEdit && (
              <Button
                size="sm"
                onClick={() => setDialogOpen(true)}
                data-ocid="materials.add.open_modal_button"
              >
                <Plus size={14} className="mr-1" /> Add Material
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <div
              className="text-center text-muted-foreground py-10"
              data-ocid="materials.empty_state"
            >
              No study materials found.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((m, i) => {
                const typeKey = m.resourceType as string;
                const config = TYPE_CONFIG[typeKey] ?? TYPE_CONFIG.link;
                const Icon = config.icon;
                return (
                  <div
                    key={String(m.id)}
                    className="border border-border rounded-xl p-4 space-y-2 hover:bg-muted/30 transition-colors"
                    data-ocid={`materials.item.${i + 1}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className={`p-1.5 rounded-lg ${config.cls}`}>
                          <Icon size={14} />
                        </div>
                        <span className="font-medium text-sm line-clamp-1">
                          {m.title}
                        </span>
                      </div>
                      <Badge
                        variant="secondary"
                        className={`${config.cls} flex-shrink-0 text-[10px]`}
                      >
                        {config.label}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {getCourseTitle(m.courseId)}
                    </p>
                    {m.description && (
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {m.description}
                      </p>
                    )}
                    <div className="flex items-center justify-between pt-1">
                      <a
                        href={m.resourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                        data-ocid={`materials.link.${i + 1}`}
                      >
                        <ExternalLink size={11} /> Open Resource
                      </a>
                      {canEdit && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-destructive hover:text-destructive"
                          onClick={() => setDeleteId(m.id)}
                          data-ocid={`materials.delete_button.${i + 1}`}
                        >
                          <Trash2 size={12} />
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent data-ocid="materials.dialog">
          <DialogHeader>
            <DialogTitle>Add Study Material</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Course</Label>
              <Select
                value={form.courseId}
                onValueChange={(v) => setForm((p) => ({ ...p, courseId: v }))}
              >
                <SelectTrigger data-ocid="materials.course.select">
                  <SelectValue placeholder="Select course" />
                </SelectTrigger>
                <SelectContent>
                  {(courses ?? []).map((c) => (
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
                data-ocid="materials.title.input"
                value={form.title}
                onChange={(e) =>
                  setForm((p) => ({ ...p, title: e.target.value }))
                }
                placeholder="Resource title"
              />
            </div>
            <div>
              <Label>URL</Label>
              <Input
                data-ocid="materials.url.input"
                value={form.resourceUrl}
                onChange={(e) =>
                  setForm((p) => ({ ...p, resourceUrl: e.target.value }))
                }
                placeholder="https://..."
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Type</Label>
                <Select
                  value={form.resourceType}
                  onValueChange={(v) =>
                    setForm((p) => ({ ...p, resourceType: v }))
                  }
                >
                  <SelectTrigger data-ocid="materials.type.select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {RESOURCE_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {isAdmin && (
                <div>
                  <Label>Uploaded By (Teacher)</Label>
                  <Select
                    value={form.uploadedBy}
                    onValueChange={(v) =>
                      setForm((p) => ({ ...p, uploadedBy: v }))
                    }
                  >
                    <SelectTrigger data-ocid="materials.teacher.select">
                      <SelectValue placeholder="Select teacher" />
                    </SelectTrigger>
                    <SelectContent>
                      {(teachers ?? []).map((t) => (
                        <SelectItem key={String(t.id)} value={String(t.id)}>
                          {t.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
            <div>
              <Label>Description (optional)</Label>
              <Textarea
                data-ocid="materials.description.textarea"
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                rows={2}
                placeholder="Brief description"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              data-ocid="materials.dialog.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAdd}
              disabled={addMut.isPending}
              data-ocid="materials.dialog.submit_button"
            >
              {addMut.isPending ? "Saving..." : "Add Material"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={deleteId !== null}
        onOpenChange={() => setDeleteId(null)}
      >
        <AlertDialogContent data-ocid="materials.delete.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Material</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this study material.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="materials.delete.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (deleteId) {
                  await deleteMut.mutateAsync(deleteId);
                  toast.success("Material deleted");
                  setDeleteId(null);
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="materials.delete.confirm_button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
