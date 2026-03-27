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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddDisciplinaryRecord,
  useDeleteDisciplinaryRecord,
  useDisciplinaryRecords,
  useStudents,
} from "../../hooks/useQueries";

const TYPE_BADGE: Record<string, string> = {
  warning: "bg-amber-100 text-amber-700",
  suspension: "bg-orange-100 text-orange-700",
  expulsion: "bg-red-100 text-red-700",
  counseling: "bg-blue-100 text-blue-700",
};

function bigintToDate(ts: bigint): string {
  return new Date(Number(ts) / 1_000_000).toLocaleDateString();
}

export default function DisciplinaryRecords() {
  const { data: records, isLoading } = useDisciplinaryRecords();
  const { data: students } = useStudents();
  const addMut = useAddDisciplinaryRecord();
  const deleteMut = useDeleteDisciplinaryRecord();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<bigint | null>(null);
  const [form, setForm] = useState({
    studentId: "",
    incidentDate: "",
    incidentType: "warning",
    description: "",
    actionTaken: "",
    recordedBy: "Admin",
  });

  const handleAdd = async () => {
    if (!form.studentId || !form.incidentDate || !form.description) {
      toast.error("Student, date, and description required");
      return;
    }
    const ts = BigInt(new Date(form.incidentDate).getTime()) * 1_000_000n;
    await addMut.mutateAsync({
      studentId: BigInt(form.studentId),
      incidentDate: ts,
      incidentType: form.incidentType,
      description: form.description,
      actionTaken: form.actionTaken,
      recordedBy: form.recordedBy,
    });
    toast.success("Record added");
    setDialogOpen(false);
    setForm({
      studentId: "",
      incidentDate: "",
      incidentType: "warning",
      description: "",
      actionTaken: "",
      recordedBy: "Admin",
    });
  };

  return (
    <div className="space-y-4" data-ocid="disciplinary.page">
      <Card className="rounded-xl border border-border shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base font-semibold">
            Disciplinary Records
          </CardTitle>
          <Button
            size="sm"
            onClick={() => setDialogOpen(true)}
            data-ocid="disciplinary.add.open_modal_button"
          >
            <Plus size={14} className="mr-1" /> Add Record
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Action Taken</TableHead>
                  <TableHead>Recorded By</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody data-ocid="disciplinary.table">
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-6">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : (records ?? []).length === 0 ? (
                  <TableRow data-ocid="disciplinary.empty_state">
                    <TableCell
                      colSpan={7}
                      className="text-center text-muted-foreground py-10"
                    >
                      No disciplinary records found.
                    </TableCell>
                  </TableRow>
                ) : (
                  (records ?? []).map((r, i) => {
                    const student = students?.find((s) => s.id === r.studentId);
                    return (
                      <TableRow
                        key={String(r.id)}
                        data-ocid={`disciplinary.item.${i + 1}`}
                      >
                        <TableCell className="font-medium">
                          {student?.name ?? `#${String(r.studentId)}`}
                        </TableCell>
                        <TableCell>{bigintToDate(r.incidentDate)}</TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className={TYPE_BADGE[r.incidentType] ?? ""}
                          >
                            {r.incidentType.charAt(0).toUpperCase() +
                              r.incidentType.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell className="max-w-[160px] truncate text-sm">
                          {r.description}
                        </TableCell>
                        <TableCell className="max-w-[140px] truncate text-sm">
                          {r.actionTaken}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {r.recordedBy}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-destructive hover:text-destructive"
                            onClick={() => setDeleteId(r.id)}
                            data-ocid={`disciplinary.delete_button.${i + 1}`}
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent data-ocid="disciplinary.dialog">
          <DialogHeader>
            <DialogTitle>Add Disciplinary Record</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Student</Label>
              <Select
                value={form.studentId}
                onValueChange={(v) => setForm((p) => ({ ...p, studentId: v }))}
              >
                <SelectTrigger data-ocid="disciplinary.student.select">
                  <SelectValue placeholder="Select student" />
                </SelectTrigger>
                <SelectContent>
                  {(students ?? []).map((s) => (
                    <SelectItem key={String(s.id)} value={String(s.id)}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Incident Date</Label>
                <Input
                  data-ocid="disciplinary.date.input"
                  type="date"
                  value={form.incidentDate}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, incidentDate: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label>Type</Label>
                <Select
                  value={form.incidentType}
                  onValueChange={(v) =>
                    setForm((p) => ({ ...p, incidentType: v as any }))
                  }
                >
                  <SelectTrigger data-ocid="disciplinary.type.select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="warning">Warning</SelectItem>
                    <SelectItem value="suspension">Suspension</SelectItem>
                    <SelectItem value="expulsion">Expulsion</SelectItem>
                    <SelectItem value="counseling">Counseling</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                data-ocid="disciplinary.description.textarea"
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                rows={2}
                placeholder="Describe the incident"
              />
            </div>
            <div>
              <Label>Action Taken</Label>
              <Textarea
                data-ocid="disciplinary.action.textarea"
                value={form.actionTaken}
                onChange={(e) =>
                  setForm((p) => ({ ...p, actionTaken: e.target.value }))
                }
                rows={2}
                placeholder="Action taken"
              />
            </div>
            <div>
              <Label>Recorded By</Label>
              <Input
                data-ocid="disciplinary.recordedby.input"
                value={form.recordedBy}
                onChange={(e) =>
                  setForm((p) => ({ ...p, recordedBy: e.target.value }))
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              data-ocid="disciplinary.dialog.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAdd}
              disabled={addMut.isPending}
              data-ocid="disciplinary.dialog.submit_button"
            >
              {addMut.isPending ? "Saving..." : "Add Record"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={deleteId !== null}
        onOpenChange={() => setDeleteId(null)}
      >
        <AlertDialogContent data-ocid="disciplinary.delete.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Record</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this disciplinary record.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="disciplinary.delete.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (deleteId) {
                  await deleteMut.mutateAsync(deleteId);
                  toast.success("Record deleted");
                  setDeleteId(null);
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="disciplinary.delete.confirm_button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
