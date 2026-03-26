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
import { Textarea } from "@/components/ui/textarea";
import { Megaphone } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddAnnouncement,
  useAnnouncements,
  useCourses,
} from "../../hooks/useQueries";

export default function LMS() {
  const { data: announcements, isLoading } = useAnnouncements();
  const { data: courses } = useCourses();
  const addMut = useAddAnnouncement();

  const [form, setForm] = useState({ courseId: "", title: "", content: "" });

  const handleAdd = async () => {
    if (!form.courseId || !form.title || !form.content) {
      toast.error("All fields required");
      return;
    }
    await addMut.mutateAsync({
      courseId: BigInt(form.courseId),
      title: form.title,
      content: form.content,
      createdAt: new Date().toISOString(),
    });
    toast.success("Announcement posted");
    setForm({ courseId: "", title: "", content: "" });
  };

  return (
    <div className="space-y-6" data-ocid="lms.page">
      <Card className="rounded-xl border border-border shadow-xs">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Post Announcement
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label>Course</Label>
            <Select
              value={form.courseId}
              onValueChange={(v) => setForm((p) => ({ ...p, courseId: v }))}
            >
              <SelectTrigger data-ocid="lms.course.select">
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
              data-ocid="lms.title.input"
              value={form.title}
              onChange={(e) =>
                setForm((p) => ({ ...p, title: e.target.value }))
              }
              placeholder="Announcement title"
            />
          </div>
          <div>
            <Label>Content</Label>
            <Textarea
              data-ocid="lms.content.textarea"
              value={form.content}
              onChange={(e) =>
                setForm((p) => ({ ...p, content: e.target.value }))
              }
              placeholder="Announcement content..."
              rows={4}
            />
          </div>
          <Button
            onClick={handleAdd}
            disabled={addMut.isPending}
            data-ocid="lms.post.button"
          >
            <Megaphone size={14} className="mr-1" />
            {addMut.isPending ? "Posting..." : "Post Announcement"}
          </Button>
        </CardContent>
      </Card>

      <Card className="rounded-xl border border-border shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base font-semibold">
            Announcements
          </CardTitle>
          <Badge variant="secondary">{announcements?.length ?? 0} total</Badge>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3" data-ocid="lms.loading_state">
              {[1, 2, 3].map((n) => (
                <Skeleton key={n} className="h-16 w-full rounded-lg" />
              ))}
            </div>
          ) : announcements?.length === 0 ? (
            <div
              className="text-center py-10 text-muted-foreground"
              data-ocid="lms.empty_state"
            >
              <Megaphone size={40} className="mx-auto mb-2 opacity-30" />
              <p>No announcements yet. Post one above!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {announcements?.map((a, i) => {
                const course = courses?.find((c) => c.courseId === a.courseId);
                return (
                  <div
                    key={String(a.announcementId)}
                    className="p-4 rounded-lg border border-border"
                    data-ocid={`lms.item.${i + 1}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-sm">{a.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {course?.title ?? "Unknown Course"} ·{" "}
                          {new Date(a.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge variant="secondary" className="shrink-0">
                        {course?.title ?? `#${String(a.courseId)}`}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      {a.content}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
