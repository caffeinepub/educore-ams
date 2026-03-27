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
  CheckCircle,
  CheckCircle2,
  CreditCard,
  Download,
  FileSpreadsheet,
  FileText,
  Loader2,
  Plus,
  Trash2,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddFee,
  useCreateCheckoutSession,
  useDeleteFee,
  useFees,
  useIsStripeConfigured,
  useMarkFeePaid,
  useStudents,
} from "../../hooks/useQueries";
import { exportToCSV } from "../../utils/csv";
import { exportToExcel } from "../../utils/excelExport";
import { exportToPDF } from "../../utils/pdfExport";

const statusBadge: Record<string, string> = {
  paid: "bg-emerald-100 text-emerald-700",
  pending: "bg-amber-100 text-amber-700",
  overdue: "bg-red-100 text-red-700",
};

const FEE_TYPES = [
  "Tuition",
  "Library",
  "Sports",
  "Transport",
  "Exam",
  "Other",
];

export default function Fees() {
  const { data: fees, isLoading } = useFees();
  const { data: students } = useStudents();
  const { data: stripeConfigured } = useIsStripeConfigured();
  const addMut = useAddFee();
  const deleteMut = useDeleteFee();
  const markPaidMut = useMarkFeePaid();
  const checkoutMut = useCreateCheckoutSession();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({
    studentId: "",
    amount: "",
    feeType: "Tuition",
    status: "pending",
    dueDate: "",
  });
  const [deleteId, setDeleteId] = useState<bigint | null>(null);
  const [payingFeeId, setPayingFeeId] = useState<bigint | null>(null);

  const totalPaid =
    fees
      ?.filter((f) => f.status === "paid")
      .reduce((s, f) => s + f.amount, 0) ?? 0;
  const totalPending =
    fees
      ?.filter((f) => f.status === "pending")
      .reduce((s, f) => s + f.amount, 0) ?? 0;
  const totalOverdue =
    fees
      ?.filter((f) => f.status === "overdue")
      .reduce((s, f) => s + f.amount, 0) ?? 0;

  const handleAdd = async () => {
    if (!form.studentId || !form.amount || !form.dueDate) {
      toast.error("Student, amount, and due date required");
      return;
    }
    await addMut.mutateAsync({
      studentId: BigInt(form.studentId),
      amount: Number(form.amount),
      feeType: form.feeType,
      status: form.status,
      dueDate: form.dueDate,
    });
    toast.success("Fee added");
    setDialogOpen(false);
    setForm({
      studentId: "",
      amount: "",
      feeType: "Tuition",
      status: "pending",
      dueDate: "",
    });
  };

  const handleMarkPaid = async (feeId: bigint) => {
    await markPaidMut.mutateAsync({
      feeId,
      paidDate: new Date().toISOString().split("T")[0],
    });
    toast.success("Fee marked as paid");
  };

  const handlePayNow = async (fee: {
    feeId: bigint;
    feeType: string;
    amount: number;
  }) => {
    if (!stripeConfigured) {
      toast.error("Please configure Stripe in Settings first");
      return;
    }
    setPayingFeeId(fee.feeId);
    try {
      const url = await checkoutMut.mutateAsync({
        items: [
          {
            productName: fee.feeType,
            productDescription: "School Fee",
            quantity: 1n,
            priceInCents: BigInt(Math.round(fee.amount * 100)),
            currency: "inr",
          },
        ],
        successUrl: window.location.href,
        cancelUrl: window.location.href,
      });
      window.location.href = url as string;
    } catch {
      toast.error("Payment failed. Please check your Stripe configuration.");
    } finally {
      setPayingFeeId(null);
    }
  };

  const getExportData = () =>
    (fees ?? []).map((f) => ({
      feeId: String(f.feeId),
      student:
        students?.find((s) => s.id === f.studentId)?.name ??
        String(f.studentId),
      amount: f.amount,
      feeType: f.feeType,
      status: f.status,
      dueDate: f.dueDate,
      paidDate: f.paidDate ?? "",
    }));

  const handleExportCSV = () => exportToCSV(getExportData(), "fees.csv");
  const handleExportPDF = () =>
    exportToPDF(
      "Fee Records",
      [
        { header: "Student", key: "student" },
        { header: "Amount", key: "amount" },
        { header: "Type", key: "feeType" },
        { header: "Status", key: "status" },
        { header: "Due Date", key: "dueDate" },
      ],
      getExportData(),
      "fees.pdf",
    );
  const handleExportExcel = () =>
    exportToExcel(
      [
        { header: "Student", key: "student" },
        { header: "Amount", key: "amount" },
        { header: "Type", key: "feeType" },
        { header: "Status", key: "status" },
        { header: "Due Date", key: "dueDate" },
      ],
      getExportData(),
      "fees.xls",
    );

  return (
    <div className="space-y-6" data-ocid="fees.page">
      {/* Payment Status Banner */}
      <div
        className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border ${
          stripeConfigured
            ? "bg-emerald-50 border-emerald-200 text-emerald-800"
            : "bg-amber-50 border-amber-200 text-amber-800"
        }`}
        data-ocid="fees.stripe_status.panel"
      >
        {stripeConfigured ? (
          <>
            <CheckCircle2 size={15} className="text-emerald-600" />
            <span>
              Stripe payment gateway is active — students can pay fees online.
            </span>
          </>
        ) : (
          <>
            <XCircle size={15} className="text-amber-600" />
            <span>
              Stripe is not configured.{" "}
              <strong>Go to Settings → Payment</strong> to add your API keys and
              enable online payments.
            </span>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            label: "Total Collected",
            value: totalPaid,
            cls: "text-emerald-700",
          },
          { label: "Pending", value: totalPending, cls: "text-amber-700" },
          { label: "Overdue", value: totalOverdue, cls: "text-red-700" },
        ].map(({ label, value, cls }) => (
          <Card
            key={label}
            className="rounded-xl border border-border shadow-xs"
          >
            <CardContent className="p-5">
              <p className="text-2xl font-bold">₹{value.toLocaleString()}</p>
              <p className={`text-sm font-medium mt-1 ${cls}`}>{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="rounded-xl border border-border shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
          <CardTitle className="text-base font-semibold">Fee Records</CardTitle>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              data-ocid="fees.export.button"
            >
              <Download size={14} className="mr-1" /> CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportPDF}
              data-ocid="fees.exportpdf.button"
            >
              <FileText size={14} className="mr-1" /> PDF
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportExcel}
              data-ocid="fees.exportexcel.button"
            >
              <FileSpreadsheet size={14} className="mr-1" /> Excel
            </Button>
            <Button
              size="sm"
              onClick={() => setDialogOpen(true)}
              data-ocid="fees.add.open_modal_button"
            >
              <Plus size={14} className="mr-1" /> Add Fee
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Paid Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody data-ocid="fees.table">
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  </TableRow>
                ) : fees?.length === 0 ? (
                  <TableRow data-ocid="fees.empty_state">
                    <TableCell
                      colSpan={7}
                      className="text-center text-muted-foreground py-10"
                    >
                      No fee records
                    </TableCell>
                  </TableRow>
                ) : (
                  fees?.map((f, i) => {
                    const student = students?.find((s) => s.id === f.studentId);
                    const isPaying = payingFeeId === f.feeId;
                    return (
                      <TableRow
                        key={String(f.feeId)}
                        data-ocid={`fees.item.${i + 1}`}
                      >
                        <TableCell className="font-medium">
                          {student?.name ?? `#${String(f.studentId)}`}
                        </TableCell>
                        <TableCell>{f.feeType}</TableCell>
                        <TableCell>₹{f.amount.toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className={statusBadge[f.status] ?? ""}
                          >
                            {f.status.charAt(0).toUpperCase() +
                              f.status.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell>{f.dueDate}</TableCell>
                        <TableCell>{f.paidDate ?? "—"}</TableCell>
                        <TableCell>
                          <div className="flex gap-1 items-center">
                            {f.status !== "paid" && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7 text-emerald-600 hover:text-emerald-700"
                                  onClick={() => handleMarkPaid(f.feeId)}
                                  disabled={markPaidMut.isPending}
                                  data-ocid={`fees.markpaid_button.${i + 1}`}
                                  title="Mark as Paid"
                                >
                                  <CheckCircle size={13} />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-7 px-2 text-xs gap-1 text-blue-700 border-blue-200 hover:bg-blue-50"
                                  onClick={() => handlePayNow(f)}
                                  disabled={isPaying || checkoutMut.isPending}
                                  data-ocid={`fees.paynow_button.${i + 1}`}
                                  title="Pay via Stripe"
                                >
                                  {isPaying ? (
                                    <Loader2
                                      size={11}
                                      className="animate-spin"
                                    />
                                  ) : (
                                    <CreditCard size={11} />
                                  )}
                                  {isPaying ? "..." : "Pay"}
                                </Button>
                              </>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-destructive hover:text-destructive"
                              onClick={() => setDeleteId(f.feeId)}
                              data-ocid={`fees.delete_button.${i + 1}`}
                            >
                              <Trash2 size={13} />
                            </Button>
                          </div>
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
        <DialogContent data-ocid="fees.dialog">
          <DialogHeader>
            <DialogTitle>Add Fee</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Student</Label>
              <Select
                value={form.studentId}
                onValueChange={(v) => setForm((p) => ({ ...p, studentId: v }))}
              >
                <SelectTrigger data-ocid="fees.student.select">
                  <SelectValue placeholder="Select student" />
                </SelectTrigger>
                <SelectContent>
                  {students?.map((s) => (
                    <SelectItem key={String(s.id)} value={String(s.id)}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Amount (₹)</Label>
                <Input
                  data-ocid="fees.amount.input"
                  type="number"
                  value={form.amount}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, amount: e.target.value }))
                  }
                  placeholder="0.00"
                />
              </div>
              <div>
                <Label>Fee Type</Label>
                <Select
                  value={form.feeType}
                  onValueChange={(v) => setForm((p) => ({ ...p, feeType: v }))}
                >
                  <SelectTrigger data-ocid="fees.type.select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FEE_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Status</Label>
                <Select
                  value={form.status}
                  onValueChange={(v) => setForm((p) => ({ ...p, status: v }))}
                >
                  <SelectTrigger data-ocid="fees.status.select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="overdue">Overdue</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Due Date</Label>
                <Input
                  data-ocid="fees.duedate.input"
                  type="date"
                  value={form.dueDate}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, dueDate: e.target.value }))
                  }
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              data-ocid="fees.dialog.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAdd}
              disabled={addMut.isPending}
              data-ocid="fees.dialog.submit_button"
            >
              {addMut.isPending ? "Saving..." : "Add Fee"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={deleteId !== null}
        onOpenChange={() => setDeleteId(null)}
      >
        <AlertDialogContent data-ocid="fees.delete.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Fee</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this fee record.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="fees.delete.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (deleteId) {
                  await deleteMut.mutateAsync(deleteId);
                  toast.success("Fee deleted");
                  setDeleteId(null);
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="fees.delete.confirm_button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
