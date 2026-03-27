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
import { Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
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

  const [form, setForm] = useState({
    targetRole: "All",
    title: "",
    message: "",
  });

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

  return (
    <div className="space-y-6" data-ocid="notifications.page">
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
                onValueChange={(v) => setForm((p) => ({ ...p, targetRole: v }))}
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
          <Badge variant="secondary">{notifications?.length ?? 0} total</Badge>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <Skeleton key={n} className="h-16 w-full" />
              ))}
            </div>
          ) : notifications?.length === 0 ? (
            <p
              className="text-muted-foreground text-sm text-center py-8"
              data-ocid="notifications.empty_state"
            >
              No notifications sent yet.
            </p>
          ) : (
            <div className="space-y-3">
              {notifications?.map((n, i) => (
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
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
