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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Download, Trophy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useExams, useStudents } from "../../hooks/useQueries";
import { exportToPDF } from "../../utils/pdfExport";

interface ResultEntry {
  studentId: string;
  score: string;
  remarks: string;
}

export default function ExamResults() {
  const { data: exams } = useExams();
  const { data: students } = useStudents();

  const [selectedExamId, setSelectedExamId] = useState("");
  const [results, setResults] = useState<Map<string, ResultEntry>>(new Map());
  const [saved, setSaved] = useState(false);

  const selectedExam = exams?.find((e) => String(e.examId) === selectedExamId);

  const updateResult = (
    studentId: string,
    field: keyof ResultEntry,
    value: string,
  ) => {
    setResults((prev) => {
      const next = new Map(prev);
      const cur = next.get(studentId) ?? { studentId, score: "", remarks: "" };
      next.set(studentId, { ...cur, [field]: value });
      return next;
    });
    setSaved(false);
  };

  const handleSave = () => {
    setSaved(true);
    toast.success("Results saved locally");
  };

  const handleExport = () => {
    if (!selectedExam || !students) return;
    const rows = students.map((s) => {
      const r = results.get(String(s.id));
      const score = Number(r?.score ?? 0);
      const max = Number(selectedExam.totalMarks);
      const pct = max > 0 ? ((score / max) * 100).toFixed(1) : "0";
      return {
        name: s.name,
        score: r?.score ?? "—",
        max: String(selectedExam.totalMarks),
        percentage: `${pct}%`,
        status: score >= max * 0.4 ? "Pass" : "Fail",
        remarks: r?.remarks ?? "",
      };
    });
    exportToPDF(
      `Exam Results: ${selectedExam.title}`,
      [
        { header: "Student", key: "name" },
        { header: "Score", key: "score" },
        { header: "Max", key: "max" },
        { header: "Percentage", key: "percentage" },
        { header: "Status", key: "status" },
        { header: "Remarks", key: "remarks" },
      ],
      rows,
      `exam-results-${selectedExamId}.pdf`,
    );
  };

  return (
    <div className="space-y-6" data-ocid="exam_results.page">
      <Card className="rounded-xl border border-border shadow-xs">
        <CardHeader>
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Trophy size={16} /> Exam Results Entry
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="max-w-sm">
            <Label>Select Exam</Label>
            <Select
              value={selectedExamId}
              onValueChange={(v) => {
                setSelectedExamId(v);
                setSaved(false);
              }}
            >
              <SelectTrigger data-ocid="exam_results.exam.select">
                <SelectValue placeholder="Choose an exam..." />
              </SelectTrigger>
              <SelectContent>
                {exams?.map((e) => (
                  <SelectItem key={String(e.examId)} value={String(e.examId)}>
                    {e.title} ({e.examDate})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedExam && (
            <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 border border-blue-100">
              <div>
                <p className="font-semibold text-sm">{selectedExam.title}</p>
                <p className="text-xs text-muted-foreground">
                  {selectedExam.examDate} · {selectedExam.venue} · Max:{" "}
                  {String(selectedExam.totalMarks)} marks
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {selectedExam && students && (
        <Card className="rounded-xl border border-border shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base font-semibold">
              Enter Marks
            </CardTitle>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleExport}
                data-ocid="exam_results.export.button"
              >
                <Download size={14} className="mr-1" /> Export PDF
              </Button>
              <Button
                size="sm"
                onClick={handleSave}
                data-ocid="exam_results.save.button"
              >
                {saved ? "Saved ✓" : "Save Results"}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>
                    Score (/{String(selectedExam.totalMarks)})
                  </TableHead>
                  <TableHead>%</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Remarks</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody data-ocid="exam_results.table">
                {students.map((s, i) => {
                  const r = results.get(String(s.id));
                  const score = Number(r?.score ?? "");
                  const max = Number(selectedExam.totalMarks);
                  const pct =
                    r?.score && max > 0
                      ? ((score / max) * 100).toFixed(1)
                      : null;
                  const pass = pct !== null && score >= max * 0.4;
                  return (
                    <TableRow
                      key={String(s.id)}
                      data-ocid={`exam_results.item.${i + 1}`}
                    >
                      <TableCell className="font-medium">{s.name}</TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          min="0"
                          max={String(selectedExam.totalMarks)}
                          value={r?.score ?? ""}
                          onChange={(e) =>
                            updateResult(String(s.id), "score", e.target.value)
                          }
                          className="w-20"
                          placeholder="—"
                          data-ocid={`exam_results.score_input.${i + 1}`}
                        />
                      </TableCell>
                      <TableCell>{pct ? `${pct}%` : "—"}</TableCell>
                      <TableCell>
                        {pct !== null ? (
                          <Badge
                            variant="secondary"
                            className={
                              pass
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-red-100 text-red-700"
                            }
                          >
                            {pass ? "Pass" : "Fail"}
                          </Badge>
                        ) : (
                          "—"
                        )}
                      </TableCell>
                      <TableCell>
                        <Input
                          value={r?.remarks ?? ""}
                          onChange={(e) =>
                            updateResult(
                              String(s.id),
                              "remarks",
                              e.target.value,
                            )
                          }
                          placeholder="Optional remarks"
                          className="w-32"
                          data-ocid={`exam_results.remarks_input.${i + 1}`}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
