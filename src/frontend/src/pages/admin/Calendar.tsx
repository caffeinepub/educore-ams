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
import { ChevronLeft, ChevronRight, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Role } from "../../App";
import type { Variant_exam_meeting_holiday_activity } from "../../backend.d";
import { useAddEvent, useDeleteEvent, useEvents } from "../../hooks/useQueries";

type EventType = Variant_exam_meeting_holiday_activity;

const EVENT_COLORS: Record<string, string> = {
  exam: "bg-red-100 text-red-700",
  meeting: "bg-blue-100 text-blue-700",
  holiday: "bg-emerald-100 text-emerald-700",
  activity: "bg-purple-100 text-purple-700",
};

const EVENT_TYPES: Array<{ value: string; label: string }> = [
  { value: "exam", label: "Exam" },
  { value: "meeting", label: "Meeting" },
  { value: "holiday", label: "Holiday" },
  { value: "activity", label: "Activity" },
];

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function bigintToDate(ts: bigint): Date {
  return new Date(Number(ts) / 1_000_000);
}

interface Props {
  role: Role | "Parent";
}

export default function CalendarPage({ role }: Props) {
  const { data: events } = useEvents();
  const addMut = useAddEvent();
  const deleteMut = useDeleteEvent();

  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<bigint | null>(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    eventDate: "",
    eventType: "exam",
  });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const eventsThisMonth = (events ?? []).filter((e) => {
    const d = bigintToDate(e.eventDate);
    return d.getFullYear() === year && d.getMonth() === month;
  });

  const getEventsForDay = (day: number) =>
    eventsThisMonth.filter((e) => bigintToDate(e.eventDate).getDate() === day);

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else setMonth((m) => m - 1);
  };
  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else setMonth((m) => m + 1);
  };

  const handleAdd = async () => {
    if (!form.title || !form.eventDate) {
      toast.error("Title and date required");
      return;
    }
    const ts = BigInt(new Date(form.eventDate).getTime()) * 1_000_000n;
    await addMut.mutateAsync({
      title: form.title,
      description: form.description,
      eventDate: ts,
      eventType: form.eventType as EventType,
    });
    toast.success("Event added");
    setDialogOpen(false);
    setForm({ title: "", description: "", eventDate: "", eventType: "exam" });
  };

  const isAdmin = role === "Admin";

  return (
    <div className="space-y-4" data-ocid="calendar.page">
      <Card className="rounded-xl border border-border shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={prevMonth}
              data-ocid="calendar.pagination_prev"
            >
              <ChevronLeft size={16} />
            </Button>
            <CardTitle className="text-base font-semibold">
              {MONTHS[month]} {year}
            </CardTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={nextMonth}
              data-ocid="calendar.pagination_next"
            >
              <ChevronRight size={16} />
            </Button>
          </div>
          {isAdmin && (
            <Button
              size="sm"
              onClick={() => setDialogOpen(true)}
              data-ocid="calendar.add.open_modal_button"
            >
              <Plus size={14} className="mr-1" /> Add Event
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-1 mb-2">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div
                key={d}
                className="text-center text-xs font-semibold text-muted-foreground py-1"
              >
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {/* Padding cells before the first day */}
            {firstDay > 0 &&
              ["sun", "mon", "tue", "wed", "thu", "fri", "sat"]
                .slice(0, firstDay)
                .map((d) => <div key={`pad-${d}`} />)}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dayEvents = getEventsForDay(day);
              const isToday =
                today.getFullYear() === year &&
                today.getMonth() === month &&
                today.getDate() === day;
              return (
                <div
                  key={day}
                  className={`min-h-[60px] rounded-lg p-1 border transition-colors ${
                    isToday
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card hover:bg-muted/40"
                  }`}
                >
                  <div
                    className={`text-xs font-medium mb-1 ${isToday ? "text-primary" : "text-foreground"}`}
                  >
                    {day}
                  </div>
                  <div className="space-y-0.5">
                    {dayEvents.map((ev) => (
                      <div
                        key={String(ev.id)}
                        className={`text-[10px] px-1 rounded truncate cursor-default group relative ${
                          EVENT_COLORS[ev.eventType as string] ??
                          "bg-muted text-muted-foreground"
                        }`}
                        title={ev.title}
                      >
                        {ev.title}
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => setDeleteId(ev.id)}
                            className="hidden group-hover:inline ml-1 text-red-500 font-bold"
                            aria-label={`Delete ${ev.title}`}
                            data-ocid="calendar.delete_button"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Legend */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(EVENT_COLORS).map(([type, cls]) => (
          <Badge key={type} variant="secondary" className={cls}>
            {type.charAt(0).toUpperCase() + type.slice(1)}
          </Badge>
        ))}
      </div>

      {/* Upcoming events list */}
      <Card className="rounded-xl border border-border shadow-xs">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Upcoming Events
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {(events ?? []).length === 0 ? (
            <p
              className="text-muted-foreground text-sm"
              data-ocid="calendar.empty_state"
            >
              No events scheduled.
            </p>
          ) : (
            (events ?? [])
              .filter(
                (e) => bigintToDate(e.eventDate) >= new Date(year, month, 1),
              )
              .sort((a, b) => Number(a.eventDate - b.eventDate))
              .slice(0, 8)
              .map((e, i) => (
                <div
                  key={String(e.id)}
                  className="flex items-start justify-between gap-3 py-2 border-b border-border last:border-0"
                  data-ocid={`calendar.item.${i + 1}`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="secondary"
                        className={EVENT_COLORS[e.eventType as string] ?? ""}
                      >
                        {e.eventType as string}
                      </Badge>
                      <span className="text-sm font-medium truncate">
                        {e.title}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {e.description}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {bigintToDate(e.eventDate).toLocaleDateString()}
                    </p>
                  </div>
                  {isAdmin && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive hover:text-destructive flex-shrink-0"
                      onClick={() => setDeleteId(e.id)}
                      data-ocid={`calendar.delete_button.${i + 1}`}
                    >
                      <Trash2 size={13} />
                    </Button>
                  )}
                </div>
              ))
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent data-ocid="calendar.dialog">
          <DialogHeader>
            <DialogTitle>Add School Event</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Title</Label>
              <Input
                data-ocid="calendar.title.input"
                value={form.title}
                onChange={(e) =>
                  setForm((p) => ({ ...p, title: e.target.value }))
                }
                placeholder="Event title"
              />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                data-ocid="calendar.description.textarea"
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="Optional description"
                rows={2}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Date</Label>
                <Input
                  data-ocid="calendar.date.input"
                  type="date"
                  value={form.eventDate}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, eventDate: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label>Type</Label>
                <Select
                  value={form.eventType}
                  onValueChange={(v) =>
                    setForm((p) => ({ ...p, eventType: v }))
                  }
                >
                  <SelectTrigger data-ocid="calendar.type.select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {EVENT_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              data-ocid="calendar.dialog.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAdd}
              disabled={addMut.isPending}
              data-ocid="calendar.dialog.submit_button"
            >
              {addMut.isPending ? "Saving..." : "Add Event"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={deleteId !== null}
        onOpenChange={() => setDeleteId(null)}
      >
        <AlertDialogContent data-ocid="calendar.delete.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Event</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this event.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="calendar.delete.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (deleteId) {
                  await deleteMut.mutateAsync(deleteId);
                  toast.success("Event deleted");
                  setDeleteId(null);
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="calendar.delete.confirm_button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
