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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Bell, Pencil, Send, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Notification } from "../../backend.d";
import { useAddNotification, useNotifications } from "../../hooks/useQueries";

const TARGET_ROLES = ["All", "Admin", "Teacher", "Student"];

const roleColors: Record<string, string> = {
  All: "bg-blue-100 text-blue-700",
  Admin: "bg-violet-100 text-violet-700",
  Teacher: "bg-emerald-100 text-emerald-700",
  Student: "bg-amber-100 text-amber-700",
};

export default function Notifications() {
  const { data: notifications, isLoading } = useNotifications();
  const addMut = useAddNotification();

  // Local list for delete/edit simulation
  const [localList, setLocalList] = useState<Notification[]>([]);
  useEffect(() => {
    if (notifications) setLocalList(notifications);
  }, [notifications]);

  const [form, setForm] = useState({
    targetRole: "All",
    title: "",
    message: "",
  });

  // Reminders state (local simulation)
  const [reminders, setReminders] = useState<
    Array<{
      id: number;
      title: string;
      message: string;
      type: string;
      targetRole: string;
      sentAt: string;
    }>
  >([
    {
      id: 1,
      title: "Fee Payment Reminder",
      message: "Please submit your tuition fees by end of month.",
      type: "Fee Payment Due",
      targetRole: "Student",
      sentAt: new Date().toLocaleDateString(),
    },
    {
      id: 2,
      title: "Library Book Return",
      message:
        "Your borrowed books are due this week. Please return them on time.",
      type: "Library Book Due",
      targetRole: "Student",
      sentAt: new Date().toLocaleDateString(),
    },
  ]);
  const [reminderForm, setReminderForm] = useState({
    title: "",
    message: "",
    type: "Fee Payment Due",
    targetRole: "All",
  });
  const REMINDER_TYPES = [
    "Fee Payment Due",
    "Library Book Due",
    "Exam Schedule",
    "Custom",
  ];

  const handleSendReminder = () => {
    if (!reminderForm.title || !reminderForm.message) {
      toast.error("Title and message required");
      return;
    }
    setReminders((prev) => [
      ...prev,
      {
        id: Date.now(),
        title: reminderForm.title,
        message: reminderForm.message,
        type: reminderForm.type,
        targetRole: reminderForm.targetRole,
        sentAt: new Date().toLocaleDateString(),
      },
    ]);
    setReminderForm({
      title: "",
      message: "",
      type: "Fee Payment Due",
      targetRole: "All",
    });
    toast.success("Reminder sent successfully");
  };

  const handleDeleteReminder = (id: number) => {
    setReminders((prev) => prev.filter((r) => r.id !== id));
    toast.success("Reminder deleted");
  };

  // Edit dialog state
  const [editItem, setEditItem] = useState<Notification | null>(null);
  const [editForm, setEditForm] = useState({
    title: "",
    message: "",
    targetRole: "All",
  });

  // Delete confirm state
  const [deleteId, setDeleteId] = useState<bigint | null>(null);

  const handleSend = async () => {
    if (!form.title || !form.message) {
      toast.error("Title and message are required");
      return;
    }
    await addMut.mutateAsync({
      targetRole: form.targetRole,
      title: form.title,
      message: form.message,
      createdAt: new Date().toISOString().split("T")[0],
    });
    toast.success("Notification sent");
    setForm({ targetRole: "All", title: "", message: "" });
  };

  const openEdit = (n: Notification) => {
    setEditItem(n);
    setEditForm({
      title: n.title,
      message: n.message,
      targetRole: n.targetRole,
    });
  };

  const handleEditSave = async () => {
    if (!editItem) return;
    // Remove old from local list
    setLocalList((prev) =>
      prev.filter((n) => n.notificationId !== editItem.notificationId),
    );
    // Add new via backend
    await addMut.mutateAsync({
      targetRole: editForm.targetRole,
      title: editForm.title,
      message: editForm.message,
      createdAt: new Date().toISOString().split("T")[0],
    });
    toast.success("Notification updated");
    setEditItem(null);
  };

  const handleDelete = (id: bigint) => {
    setLocalList((prev) => prev.filter((n) => n.notificationId !== id));
    toast.success("Notification deleted");
    setDeleteId(null);
  };

  return (
    <div className="space-y-6" data-ocid="notifications.page">
      <Tabs defaultValue="notifications">
        <TabsList>
          <TabsTrigger
            value="notifications"
            data-ocid="notifications.notifications.tab"
          >
            Notifications
          </TabsTrigger>
          <TabsTrigger
            value="reminders"
            data-ocid="notifications.reminders.tab"
          >
            <Bell size={13} className="mr-1.5" />
            Reminders
            {reminders.length > 0 && (
              <span className="ml-1.5 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                {reminders.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="notifications" className="mt-4">
          <Card className="rounded-xl border border-border shadow-xs">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Compose Notification
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label>Target Audience</Label>
                  <Select
                    value={form.targetRole}
                    onValueChange={(v) =>
                      setForm((p) => ({ ...p, targetRole: v }))
                    }
                  >
                    <SelectTrigger data-ocid="notifications.target.select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TARGET_ROLES.map((r) => (
                        <SelectItem key={r} value={r}>
                          {r}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-2">
                  <Label>Title</Label>
                  <Input
                    data-ocid="notifications.title.input"
                    value={form.title}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, title: e.target.value }))
                    }
                    placeholder="Notification title..."
                  />
                </div>
              </div>
              <div>
                <Label>Message</Label>
                <Textarea
                  data-ocid="notifications.message.textarea"
                  value={form.message}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, message: e.target.value }))
                  }
                  placeholder="Write your notification message here..."
                  rows={4}
                />
              </div>
              <Button
                onClick={handleSend}
                disabled={addMut.isPending}
                data-ocid="notifications.send.button"
              >
                <Send size={14} className="mr-2" />
                {addMut.isPending ? "Sending..." : "Send Notification"}
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-border shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base font-semibold">
                Sent Notifications
              </CardTitle>
              <Badge variant="secondary">{localList.length} total</Badge>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((n) => (
                    <Skeleton key={n} className="h-16 w-full" />
                  ))}
                </div>
              ) : localList.length === 0 ? (
                <p
                  className="text-muted-foreground text-sm text-center py-8"
                  data-ocid="notifications.empty_state"
                >
                  No notifications sent yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {localList.map((n, i) => (
                    <div
                      key={String(n.notificationId)}
                      className="p-4 rounded-lg border border-border"
                      data-ocid={`notifications.item.${i + 1}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm">{n.title}</p>
                          <p className="text-sm text-muted-foreground mt-1">
                            {n.message}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-1 flex-shrink-0">
                          <Badge
                            variant="secondary"
                            className={roleColors[n.targetRole] ?? ""}
                          >
                            {n.targetRole}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {n.createdAt}
                          </span>
                          <div className="flex gap-1 mt-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-blue-500 hover:text-blue-600"
                              onClick={() => openEdit(n)}
                              data-ocid={`notifications.edit_button.${i + 1}`}
                            >
                              <Pencil size={12} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-destructive hover:text-destructive"
                              onClick={() => setDeleteId(n.notificationId)}
                              data-ocid={`notifications.delete_button.${i + 1}`}
                            >
                              <Trash2 size={12} />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Edit Dialog */}
          <Dialog
            open={!!editItem}
            onOpenChange={(o) => !o && setEditItem(null)}
          >
            <DialogContent data-ocid="notifications.edit.dialog">
              <DialogHeader>
                <DialogTitle>Edit Notification</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Target</Label>
                  <Select
                    value={editForm.targetRole}
                    onValueChange={(v) =>
                      setEditForm((p) => ({ ...p, targetRole: v }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TARGET_ROLES.map((r) => (
                        <SelectItem key={r} value={r}>
                          {r}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Title</Label>
                  <Input
                    value={editForm.title}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, title: e.target.value }))
                    }
                    data-ocid="notifications.edit_title.input"
                  />
                </div>
                <div>
                  <Label>Message</Label>
                  <Textarea
                    value={editForm.message}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, message: e.target.value }))
                    }
                    rows={4}
                    data-ocid="notifications.edit_message.textarea"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setEditItem(null)}
                  data-ocid="notifications.edit.cancel_button"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleEditSave}
                  disabled={addMut.isPending}
                  data-ocid="notifications.edit.save_button"
                >
                  {addMut.isPending ? "Saving..." : "Save Changes"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Delete Confirm */}
          <AlertDialog
            open={deleteId !== null}
            onOpenChange={() => setDeleteId(null)}
          >
            <AlertDialogContent data-ocid="notifications.delete.dialog">
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Notification</AlertDialogTitle>
                <AlertDialogDescription>
                  This will remove the notification from the list.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel data-ocid="notifications.delete.cancel_button">
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => deleteId && handleDelete(deleteId)}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  data-ocid="notifications.delete.confirm_button"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </TabsContent>

        <TabsContent value="reminders" className="space-y-4 mt-4">
          <Card className="rounded-xl border border-border shadow-xs">
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Bell size={16} className="text-red-500" />
                Send Reminder
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Reminder Type</Label>
                  <Select
                    value={reminderForm.type}
                    onValueChange={(v) =>
                      setReminderForm((p) => ({ ...p, type: v }))
                    }
                  >
                    <SelectTrigger data-ocid="reminders.type.select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {REMINDER_TYPES.map((t) => (
                        <SelectItem key={t} value={t}>
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Target Role</Label>
                  <Select
                    value={reminderForm.targetRole}
                    onValueChange={(v) =>
                      setReminderForm((p) => ({ ...p, targetRole: v }))
                    }
                  >
                    <SelectTrigger data-ocid="reminders.target.select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TARGET_ROLES.map((r) => (
                        <SelectItem key={r} value={r}>
                          {r}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label>Title</Label>
                <Input
                  value={reminderForm.title}
                  onChange={(e) =>
                    setReminderForm((p) => ({ ...p, title: e.target.value }))
                  }
                  placeholder="Reminder title..."
                  data-ocid="reminders.title.input"
                />
              </div>
              <div>
                <Label>Message</Label>
                <Textarea
                  value={reminderForm.message}
                  onChange={(e) =>
                    setReminderForm((p) => ({ ...p, message: e.target.value }))
                  }
                  placeholder="Write reminder message..."
                  rows={3}
                  data-ocid="reminders.message.textarea"
                />
              </div>
              <Button
                onClick={handleSendReminder}
                data-ocid="reminders.send.button"
              >
                <Bell size={13} className="mr-2" /> Send Reminder
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-border shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base font-semibold">
                Sent Reminders
              </CardTitle>
              <Badge variant="secondary" className="bg-red-100 text-red-700">
                {reminders.length} active
              </Badge>
            </CardHeader>
            <CardContent>
              {reminders.length === 0 ? (
                <p
                  className="text-muted-foreground text-sm text-center py-8"
                  data-ocid="reminders.empty_state"
                >
                  No reminders sent yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {reminders.map((r, i) => (
                    <div
                      key={r.id}
                      className="p-4 rounded-lg border-2 border-red-200 bg-red-50"
                      data-ocid={`reminders.item.${i + 1}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                              {r.type}
                            </span>
                            <span className="bg-violet-100 text-violet-700 text-[10px] font-medium px-2 py-0.5 rounded-full">
                              {r.targetRole}
                            </span>
                          </div>
                          <p className="font-semibold text-sm text-red-800">
                            {r.title}
                          </p>
                          <p className="text-sm text-red-700 mt-1">
                            {r.message}
                          </p>
                          <p className="text-xs text-red-500 mt-1">
                            {r.sentAt}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive"
                          onClick={() => handleDeleteReminder(r.id)}
                          data-ocid={`reminders.delete_button.${i + 1}`}
                        >
                          <Trash2 size={12} />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
