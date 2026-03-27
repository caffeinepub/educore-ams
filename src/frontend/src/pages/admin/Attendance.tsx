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
import { Download, FileSpreadsheet, FileText } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAttendance,
  useMarkAttendance,
  useStudents,
} from "../../hooks/useQueries";
import { exportToCSV } from "../../utils/csv";
import { exportToExcel } from "../../utils/excelExport";
import { exportToPDF } from "../../utils/pdfExport";

const statusColors: Record<string, string> = {
  Present: "bg-emerald-100 text-emerald-700 hover:bg-emerald-100",
  Absent: "bg-red-100 text-red-700 hover:bg-red-100",
  Late: "bg-amber-100 text-amber-700 hover:bg-amber-100",
};

export default function Attendance() {
  const { data: students } = useStudents();
  const { data: records, isLoading } = useAttendance();
  const markMut = useMarkAttendance();

  const [form, setForm] = useState({
    studentId: "",
    classDate: "",
    status: "Present",
  });

  const handleMark = async () => {
    if (!form.studentId || !form.classDate) {
      toast.error("Student and date required");
      return;
    }
    await markMut.mutateAsync({
      studentId: BigInt(form.studentId),
      classDate: form.classDate,
      status: form.status,
    });
    toast.success("Attendance marked");
    setForm({ studentId: "", classDate: "", status: "Present" });
  };

  const getExportData = () =>
    (records ?? []).map((r) => ({
      id: String(r.attendanceId),
      studentId: String(r.studentId),
      student: students?.find((s) => s.id === r.studentId)?.name ?? "",
      date: r.classDate,
      status: r.status,
    }));

  const handleExportCSV = () => exportToCSV(getExportData(), "attendance.csv");
  const handleExportPDF = () =>
    exportToPDF(
      "Attendance Records",
      [
        { header: "Student", key: "student" },
        { header: "Date", key: "date" },
        { header: "Status", key: "status" },
      ],
      getExportData(),
      "attendance.pdf",
    );
  const handleExportExcel = () =>
    exportToExcel(
      [
        { header: "Student", key: "student" },
        { header: "Date", key: "date" },
        { header: "Status", key: "status" },
      ],
      getExportData(),
      "attendance.xls",
    );

  return (
    <div className="space-y-6" data-ocid="attendance.page">
      <Card className="rounded-xl border border-border shadow-xs">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Mark Attendance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div>
              <Label>Student</Label>
              <Select
                value={form.studentId}
                onValueChange={(v) => setForm((p) => ({ ...p, studentId: v }))}
              >
                <SelectTrigger data-ocid="attendance.student.select">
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
            <div>
              <Label>Date</Label>
              <Input
                data-ocid="attendance.date.input"
                type="date"
                value={form.classDate}
                onChange={(e) =>
                  setForm((p) => ({ ...p, classDate: e.target.value }))
                }
              />
            </div>
            <div>
              <Label>Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) => setForm((p) => ({ ...p, status: v }))}
              >
                <SelectTrigger data-ocid="attendance.status.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Present">Present</SelectItem>
                  <SelectItem value="Absent">Absent</SelectItem>
                  <SelectItem value="Late">Late</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              onClick={handleMark}
              disabled={markMut.isPending}
              data-ocid="attendance.mark.button"
            >
              {markMut.isPending ? "Saving..." : "Mark Attendance"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-xl border border-border shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
          <CardTitle className="text-base font-semibold">
            Attendance Records
          </CardTitle>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              data-ocid="attendance.export.button"
            >
              <Download size={14} className="mr-1" /> CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportPDF}
              data-ocid="attendance.exportpdf.button"
            >
              <FileText size={14} className="mr-1" /> PDF
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportExcel}
              data-ocid="attendance.exportexcel.button"
            >
              <FileSpreadsheet size={14} className="mr-1" /> Excel
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody data-ocid="attendance.table">
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={3}>
                    <Skeleton className="h-4 w-full" />
                  </TableCell>
                </TableRow>
              ) : records?.length === 0 ? (
                <TableRow data-ocid="attendance.empty_state">
                  <TableCell
                    colSpan={3}
                    className="text-center text-muted-foreground py-10"
                  >
                    No attendance records
                  </TableCell>
                </TableRow>
              ) : (
                records?.map((r, i) => {
                  const student = students?.find((s) => s.id === r.studentId);
                  return (
                    <TableRow
                      key={String(r.attendanceId)}
                      data-ocid={`attendance.item.${i + 1}`}
                    >
                      <TableCell className="font-medium">
                        {student?.name ?? `#${String(r.studentId)}`}
                      </TableCell>
                      <TableCell>{r.classDate}</TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={statusColors[r.status] ?? ""}
                        >
                          {r.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
