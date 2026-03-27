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
import { Textarea } from "@/components/ui/textarea";
import { Mail, MailOpen, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Role } from "../App";
import {
  useDeleteMessage,
  useMarkMessageRead,
  useMessages,
  useSendMessage,
} from "../hooks/useQueries";

function bigintToDate(ts: bigint): Date {
  return new Date(Number(ts) / 1_000_000);
}

interface Props {
  role: Role | "Parent";
}

export default function Messaging({ role }: Props) {
  const roleStr = role as string;
  const { data: messages, isLoading } = useMessages(roleStr);
  const sendMut = useSendMessage();
  const markReadMut = useMarkMessageRead();
  const deleteMut = useDeleteMessage();

  const [composing, setComposing] = useState(false);
  const [selected, setSelected] = useState<bigint | null>(null);
  const [form, setForm] = useState({ toRole: "Admin", subject: "", body: "" });

  const unread = (messages ?? []).filter((m) => !m.isRead).length;

  const handleSend = async () => {
    if (!form.subject || !form.body) {
      toast.error("Subject and body required");
      return;
    }
    await sendMut.mutateAsync({
      fromRole: roleStr,
      toRole: form.toRole,
      subject: form.subject,
      body: form.body,
    });
    toast.success("Message sent");
    setComposing(false);
    setForm({ toRole: "Admin", subject: "", body: "" });
  };

  const handleOpen = async (id: bigint, isRead: boolean) => {
    setSelected(id);
    if (!isRead) {
      await markReadMut.mutateAsync(id);
    }
  };

  const selectedMsg = (messages ?? []).find((m) => m.id === selected);

  return (
    <div className="space-y-4" data-ocid="messaging.page">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold">Inbox</h2>
          {unread > 0 && (
            <Badge className="bg-blue-600 text-white hover:bg-blue-600">
              {unread}
            </Badge>
          )}
        </div>
        <Button
          size="sm"
          onClick={() => setComposing(true)}
          data-ocid="messaging.compose.open_modal_button"
        >
          <Plus size={14} className="mr-1" /> Compose
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Message list */}
        <Card className="rounded-xl border border-border shadow-xs">
          <CardContent className="p-0 divide-y divide-border">
            {isLoading ? (
              <div className="p-6 text-center text-muted-foreground text-sm">
                Loading...
              </div>
            ) : (messages ?? []).length === 0 ? (
              <div
                className="p-6 text-center text-muted-foreground text-sm"
                data-ocid="messaging.empty_state"
              >
                No messages yet.
              </div>
            ) : (
              (messages ?? []).map((m, i) => (
                <button
                  type="button"
                  key={String(m.id)}
                  className={`w-full text-left px-4 py-3 hover:bg-muted/40 transition-colors ${
                    selected === m.id ? "bg-muted/60" : ""
                  }`}
                  onClick={() => handleOpen(m.id, m.isRead)}
                  data-ocid={`messaging.item.${i + 1}`}
                >
                  <div className="flex items-start gap-2">
                    {m.isRead ? (
                      <MailOpen
                        size={14}
                        className="text-muted-foreground mt-0.5 flex-shrink-0"
                      />
                    ) : (
                      <Mail
                        size={14}
                        className="text-blue-600 mt-0.5 flex-shrink-0"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`text-sm truncate ${m.isRead ? "text-muted-foreground" : "font-semibold"}`}
                        >
                          {m.subject}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5 text-destructive hover:text-destructive flex-shrink-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteMut
                              .mutateAsync(m.id)
                              .then(() => toast.success("Deleted"));
                          }}
                          data-ocid={`messaging.delete_button.${i + 1}`}
                        >
                          <Trash2 size={10} />
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        From: {m.fromRole} → {m.toRole}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {bigintToDate(m.sentAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </button>
              ))
            )}
          </CardContent>
        </Card>

        {/* Message detail or compose */}
        <Card className="rounded-xl border border-border shadow-xs">
          {composing ? (
            <>
              <CardHeader>
                <CardTitle className="text-base font-semibold">
                  New Message
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label>To</Label>
                  <Select
                    value={form.toRole}
                    onValueChange={(v) => setForm((p) => ({ ...p, toRole: v }))}
                  >
                    <SelectTrigger data-ocid="messaging.to.select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Admin">Admin</SelectItem>
                      <SelectItem value="Teacher">Teacher</SelectItem>
                      <SelectItem value="Student">Student</SelectItem>
                      <SelectItem value="Parent">Parent</SelectItem>
                      <SelectItem value="All">All</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Subject</Label>
                  <Input
                    data-ocid="messaging.subject.input"
                    value={form.subject}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, subject: e.target.value }))
                    }
                    placeholder="Subject"
                  />
                </div>
                <div>
                  <Label>Message</Label>
                  <Textarea
                    data-ocid="messaging.body.textarea"
                    value={form.body}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, body: e.target.value }))
                    }
                    rows={5}
                    placeholder="Type your message..."
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={handleSend}
                    disabled={sendMut.isPending}
                    data-ocid="messaging.send.button"
                  >
                    {sendMut.isPending ? "Sending..." : "Send"}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setComposing(false)}
                    data-ocid="messaging.cancel.button"
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </>
          ) : selectedMsg ? (
            <>
              <CardHeader>
                <CardTitle className="text-base font-semibold">
                  {selectedMsg.subject}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span>
                    From: <strong>{selectedMsg.fromRole}</strong>
                  </span>
                  <span>
                    To: <strong>{selectedMsg.toRole}</strong>
                  </span>
                  <span>
                    {bigintToDate(selectedMsg.sentAt).toLocaleString()}
                  </span>
                </div>
                <p className="text-sm whitespace-pre-wrap">
                  {selectedMsg.body}
                </p>
              </CardContent>
            </>
          ) : (
            <CardContent className="flex items-center justify-center h-40 text-muted-foreground text-sm">
              Select a message to read
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
}
