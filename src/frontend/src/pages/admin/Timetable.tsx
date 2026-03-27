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
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddTimetableEntry,
  useCourses,
  useDeleteTimetableEntry,
  useTeachers,
  useTimetable,
} from "../../hooks/useQueries";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const dayColors: Record<string, string> = {
  Monday: "bg-blue-100 text-blue-700",
  Tuesday: "bg-violet-100 text-violet-700",
  Wednesday: "bg-emerald-100 text-emerald-700",
  Thursday: "bg-amber-100 text-amber-700",
  Friday: "bg-rose-100 text-rose-700",
  Saturday: "bg-slate-100 text-slate-700",
};

export default function Timetable() {
  const { data: entries, isLoading } = useTimetable();
  const { data: courses } = useCourses();
  const { data: teachers } = useTeachers();
  const addMut = useAddTimetableEntry();
  const deleteMut = useDeleteTimetableEntry();

  const [form, setForm] = useState({
    courseId: "",
    teacherId: "",
    dayOfWeek: "",
    startTime: "08:00",
    endTime: "09:30",
    room: "",
  });
  const [deleteId, setDeleteId] = useState<bigint | null>(null);

  const handleAdd = async () => {
    if (!form.courseId || !form.teacherId || !form.dayOfWeek) {
      toast.error("Course, teacher, and day are required");
      return;
    }
    await addMut.mutateAsync({
      courseId: BigInt(form.courseId),
      teacherId: BigInt(form.teacherId),
      dayOfWeek: form.dayOfWeek,
      startTime: form.startTime,
      endTime: form.endTime,
      room: form.room,
    });
    toast.success("Timetable entry added");
    setForm({
      courseId: "",
      teacherId: "",
      dayOfWeek: "",
      startTime: "08:00",
      endTime: "09:30",
      room: "",
    });
  };

  const sortedEntries = [...(entries ?? [])].sort((a, b) => {
    const dayOrder = DAYS.indexOf(a.dayOfWeek) - DAYS.indexOf(b.dayOfWeek);
    if (dayOrder !== 0) return dayOrder;
    return a.startTime.localeCompare(b.startTime);
  });

  return (
    <div className="space-y-6" data-ocid="timetable.page">
      <Card className="rounded-xl border border-border shadow-xs">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Add Timetable Entry
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Course</Label>
              <Select
                value={form.courseId}
                onValueChange={(v) => setForm((p) => ({ ...p, courseId: v }))}
              >
                <SelectTrigger data-ocid="timetable.course.select">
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
              <Label>Teacher</Label>
              <Select
                value={form.teacherId}
                onValueChange={(v) => setForm((p) => ({ ...p, teacherId: v }))}
              >
                <SelectTrigger data-ocid="timetable.teacher.select">
                  <SelectValue placeholder="Select teacher" />
                </SelectTrigger>
                <SelectContent>
                  {teachers?.map((t) => (
                    <SelectItem key={String(t.id)} value={String(t.id)}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Day of Week</Label>
              <Select
                value={form.dayOfWeek}
                onValueChange={(v) => setForm((p) => ({ ...p, dayOfWeek: v }))}
              >
                <SelectTrigger data-ocid="timetable.day.select">
                  <SelectValue placeholder="Select day" />
                </SelectTrigger>
                <SelectContent>
                  {DAYS.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Start Time</Label>
              <Input
                data-ocid="timetable.start.input"
                type="time"
                value={form.startTime}
                onChange={(e) =>
                  setForm((p) => ({ ...p, startTime: e.target.value }))
                }
              />
            </div>
            <div>
              <Label>End Time</Label>
              <Input
                data-ocid="timetable.end.input"
                type="time"
                value={form.endTime}
                onChange={(e) =>
                  setForm((p) => ({ ...p, endTime: e.target.value }))
                }
              />
            </div>
            <div>
              <Label>Room</Label>
              <Input
                data-ocid="timetable.room.input"
                value={form.room}
                onChange={(e) =>
                  setForm((p) => ({ ...p, room: e.target.value }))
                }
                placeholder="e.g. Room 201"
              />
            </div>
          </div>
          <Button
            className="mt-4"
            onClick={handleAdd}
            disabled={addMut.isPending}
            data-ocid="timetable.add.button"
          >
            <Plus size={14} className="mr-1" />
            {addMut.isPending ? "Adding..." : "Add Entry"}
          </Button>
        </CardContent>
      </Card>

      <Card className="rounded-xl border border-border shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base font-semibold">
            Weekly Schedule
          </CardTitle>
          <Badge variant="secondary">{entries?.length ?? 0} entries</Badge>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Day</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Teacher</TableHead>
                  <TableHead>Room</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody data-ocid="timetable.table">
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={6}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  </TableRow>
                ) : sortedEntries.length === 0 ? (
                  <TableRow data-ocid="timetable.empty_state">
                    <TableCell
                      colSpan={6}
                      className="text-center text-muted-foreground py-10"
                    >
                      No schedule entries
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedEntries.map((e, i) => {
                    const course = courses?.find(
                      (c) => c.courseId === e.courseId,
                    );
                    const teacher = teachers?.find((t) => t.id === e.teacherId);
                    return (
                      <TableRow
                        key={String(e.entryId)}
                        data-ocid={`timetable.item.${i + 1}`}
                      >
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className={dayColors[e.dayOfWeek] ?? ""}
                          >
                            {e.dayOfWeek}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-mono text-sm">
                          {e.startTime} – {e.endTime}
                        </TableCell>
                        <TableCell className="font-medium">
                          {course?.title ?? `#${String(e.courseId)}`}
                        </TableCell>
                        <TableCell>
                          {teacher?.name ?? `#${String(e.teacherId)}`}
                        </TableCell>
                        <TableCell>{e.room}</TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-destructive hover:text-destructive"
                            onClick={() => setDeleteId(e.entryId)}
                            data-ocid={`timetable.delete_button.${i + 1}`}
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
        <AlertDialogContent data-ocid="timetable.delete.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Entry</AlertDialogTitle>
            <AlertDialogDescription>
              Remove this timetable entry?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="timetable.delete.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (deleteId) {
                  await deleteMut.mutateAsync(deleteId);
                  toast.success("Entry deleted");
                  setDeleteId(null);
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="timetable.delete.confirm_button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
