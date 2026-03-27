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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Camera,
  Download,
  FileSpreadsheet,
  FileText,
  QrCode,
  StopCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  useAttendance,
  useMarkAttendance,
  useStudents,
} from "../../hooks/useQueries";
import { useQRScanner } from "../../qr-code/useQRScanner";
import { exportToCSV } from "../../utils/csv";
import { exportToExcel } from "../../utils/excelExport";
import { exportToPDF } from "../../utils/pdfExport";

const statusColors: Record<string, string> = {
  Present: "bg-emerald-100 text-emerald-700 hover:bg-emerald-100",
  Absent: "bg-red-100 text-red-700 hover:bg-red-100",
  Late: "bg-amber-100 text-amber-700 hover:bg-amber-100",
};

function QRScannerTab() {
  const { data: students } = useStudents();
  const markMut = useMarkAttendance();
  const [scannedStudents, setScannedStudents] = useState<
    { studentName: string; time: string; status: string }[]
  >([]);

  const scanner = useQRScanner({
    facingMode: "environment",
    scanInterval: 300,
    maxResults: 20,
  });

  // React to new QR results
  const lastResultTimestamp = scanner.qrResults[0]?.timestamp ?? 0;
  const lastResultData = scanner.qrResults[0]?.data ?? "";
  useEffect(() => {
    if (!lastResultData || !lastResultTimestamp) return;
    const match = lastResultData.match(/^STUDENT-(\d+)$/);
    if (!match) {
      toast.error(`Unknown QR: ${lastResultData}`);
      return;
    }
    const studentId = BigInt(match[1]);
    const student = students?.find((s) => s.id === studentId);
    const today = new Date().toISOString().split("T")[0];

    markMut
      .mutateAsync({ studentId, classDate: today, status: "Present" })
      .then(() => {
        const name = student?.name ?? `Student #${String(studentId)}`;
        toast.success(`Marked Present: ${name}`);
        setScannedStudents((prev) => [
          {
            studentName: name,
            time: new Date().toLocaleTimeString(),
            status: "Present",
          },
          ...prev.slice(0, 4),
        ]);
      });
  }, [lastResultTimestamp, lastResultData, students, markMut]);

  return (
    <div className="space-y-4" data-ocid="attendance.qr_scanner.section">
      <Card className="rounded-xl border border-border shadow-xs">
        <CardHeader>
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <QrCode size={16} />
            QR Code Attendance Scanner
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Point camera at student&apos;s QR code ID card to mark attendance
            automatically.
          </p>

          <div className="relative rounded-xl overflow-hidden bg-slate-900 aspect-video max-w-lg mx-auto">
            <video
              ref={scanner.videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            <canvas ref={scanner.canvasRef} className="hidden" />
            {!scanner.isActive && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center text-white">
                  <QrCode size={48} className="mx-auto mb-2 opacity-50" />
                  <p className="text-sm opacity-70">Camera not started</p>
                </div>
              </div>
            )}
            {scanner.isScanning && (
              <div className="absolute top-3 right-3">
                <span className="flex items-center gap-1.5 bg-emerald-500/90 text-white text-xs font-medium px-2 py-1 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  Scanning
                </span>
              </div>
            )}
          </div>

          {scanner.error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200">
              <p className="text-sm text-red-600">{scanner.error.message}</p>
            </div>
          )}

          <div className="flex gap-2 flex-wrap">
            {!scanner.isScanning ? (
              <Button
                onClick={() => scanner.startScanning()}
                disabled={scanner.isLoading || !scanner.isReady}
                data-ocid="attendance.qr.start_button"
              >
                <Camera size={14} className="mr-2" />
                {scanner.isLoading ? "Starting..." : "Start Scanner"}
              </Button>
            ) : (
              <Button
                variant="outline"
                onClick={() => scanner.stopScanning()}
                data-ocid="attendance.qr.stop_button"
              >
                <StopCircle size={14} className="mr-2" />
                Stop Scanner
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {scannedStudents.length > 0 && (
        <Card className="rounded-xl border border-border shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Recent Scans
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {scannedStudents.map((s, i) => (
                <div
                  key={s.studentName + s.time}
                  className="flex items-center justify-between p-3 rounded-lg border border-border"
                  data-ocid={`attendance.scan.item.${i + 1}`}
                >
                  <div>
                    <p className="font-medium text-sm">{s.studentName}</p>
                    <p className="text-xs text-muted-foreground">{s.time}</p>
                  </div>
                  <Badge
                    variant="secondary"
                    className={statusColors[s.status] ?? ""}
                  >
                    {s.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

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
      <Tabs defaultValue="manual">
        <TabsList>
          <TabsTrigger value="manual" data-ocid="attendance.manual.tab">
            Manual Entry
          </TabsTrigger>
          <TabsTrigger value="qr" data-ocid="attendance.qr.tab">
            <QrCode size={13} className="mr-1" /> QR Scanner
          </TabsTrigger>
        </TabsList>

        <TabsContent value="manual" className="space-y-6 mt-4">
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
                    onValueChange={(v) =>
                      setForm((p) => ({ ...p, studentId: v }))
                    }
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
                      const student = students?.find(
                        (s) => s.id === r.studentId,
                      );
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
        </TabsContent>

        <TabsContent value="qr" className="mt-4">
          <QRScannerTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
