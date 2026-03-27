import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Role } from "../../App";
import { useCourses, useGrades, useStudents } from "../../hooks/useQueries";

function letterColor(g: string) {
  if (g.startsWith("A")) return "bg-emerald-100 text-emerald-700";
  if (g.startsWith("B")) return "bg-blue-100 text-blue-700";
  if (g.startsWith("C")) return "bg-amber-100 text-amber-700";
  return "bg-red-100 text-red-700";
}

interface Props {
  role: Role | "Parent";
  linkedId?: bigint;
}

export default function PerformanceTracker({ role, linkedId }: Props) {
  const { data: students } = useStudents();
  const { data: grades } = useGrades();
  const { data: courses } = useCourses();

  const isAdmin = role === "Admin";
  const defaultId = linkedId ? String(linkedId) : isAdmin ? "" : "";
  const [selectedId, setSelectedId] = useState(defaultId);

  const effectiveId = selectedId || defaultId;

  const student = students?.find((s) => String(s.id) === effectiveId);
  const studentGrades = (grades ?? []).filter(
    (g) => String(g.studentId) === effectiveId,
  );

  // Line chart: score over time
  const timelineData = [...studentGrades]
    .sort((a, b) => a.gradedAt.localeCompare(b.gradedAt))
    .map((g, i) => {
      const course = courses?.find((c) => c.courseId === g.courseId);
      return {
        name: course?.title ?? `#${i + 1}`,
        score: g.score,
        date: g.gradedAt,
      };
    });

  // Radar chart: performance per subject
  const radarData = studentGrades.map((g) => {
    const course = courses?.find((c) => c.courseId === g.courseId);
    return {
      subject: course?.title ?? `#${String(g.courseId)}`,
      score: g.score,
    };
  });

  // Rank among all students per course
  const rankInfo = studentGrades.map((g) => {
    const course = courses?.find((c) => c.courseId === g.courseId);
    const courseGrades = (grades ?? []).filter(
      (x) => x.courseId === g.courseId,
    );
    const sorted = [...courseGrades].sort((a, b) => b.score - a.score);
    const rank = sorted.findIndex((x) => x.gradeId === g.gradeId) + 1;
    const percentile = Math.round(
      ((courseGrades.length - rank) / courseGrades.length) * 100,
    );
    return {
      course: course?.title ?? "Unknown",
      score: g.score,
      rank,
      total: courseGrades.length,
      percentile,
      letterGrade: g.letterGrade,
    };
  });

  const avgScore = studentGrades.length
    ? (
        studentGrades.reduce((s, g) => s + g.score, 0) / studentGrades.length
      ).toFixed(1)
    : "N/A";

  return (
    <div className="space-y-4" data-ocid="performance.page">
      {isAdmin && (
        <Card className="rounded-xl border border-border shadow-xs">
          <CardContent className="p-4">
            <Select value={selectedId} onValueChange={setSelectedId}>
              <SelectTrigger
                className="max-w-xs"
                data-ocid="performance.student.select"
              >
                <SelectValue placeholder="Select a student" />
              </SelectTrigger>
              <SelectContent>
                {(students ?? []).map((s) => (
                  <SelectItem key={String(s.id)} value={String(s.id)}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      )}

      {student && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { label: "Student", value: student.name },
              { label: "Average Score", value: `${avgScore}%` },
              { label: "Courses Graded", value: studentGrades.length },
            ].map(({ label, value }) => (
              <Card
                key={label}
                className="rounded-xl border border-border shadow-xs"
              >
                <CardContent className="p-4">
                  <p className="text-xl font-bold">{value}</p>
                  <p className="text-xs text-muted-foreground mt-1">{label}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="rounded-xl border border-border shadow-xs">
              <CardHeader>
                <CardTitle className="text-base font-semibold">
                  Score Timeline
                </CardTitle>
              </CardHeader>
              <CardContent>
                {timelineData.length === 0 ? (
                  <p className="text-muted-foreground text-sm">No data yet</p>
                ) : (
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={timelineData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="score"
                        stroke="#2563eb"
                        dot={{ r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-xl border border-border shadow-xs">
              <CardHeader>
                <CardTitle className="text-base font-semibold">
                  Subject Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                {radarData.length === 0 ? (
                  <p className="text-muted-foreground text-sm">No data yet</p>
                ) : (
                  <ResponsiveContainer width="100%" height={200}>
                    <RadarChart data={radarData}>
                      <PolarGrid />
                      <PolarAngleAxis
                        dataKey="subject"
                        tick={{ fontSize: 10 }}
                      />
                      <Radar
                        name="Score"
                        dataKey="score"
                        stroke="#2563eb"
                        fill="#2563eb"
                        fillOpacity={0.3}
                      />
                      <Tooltip />
                    </RadarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>

          <Card className="rounded-xl border border-border shadow-xs">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Rank & Percentile
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Course</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead>Rank</TableHead>
                    <TableHead>Percentile</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rankInfo.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="text-center text-muted-foreground py-8"
                        data-ocid="performance.empty_state"
                      >
                        No ranking data
                      </TableCell>
                    </TableRow>
                  ) : (
                    rankInfo.map((r, i) => (
                      <TableRow
                        key={`${r.course}-${i}`}
                        data-ocid={`performance.item.${i + 1}`}
                      >
                        <TableCell className="font-medium">
                          {r.course}
                        </TableCell>
                        <TableCell>{r.score}%</TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className={letterColor(r.letterGrade)}
                          >
                            {r.letterGrade}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          #{r.rank} of {r.total}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className={
                              r.percentile >= 75
                                ? "bg-emerald-100 text-emerald-700"
                                : r.percentile >= 50
                                  ? "bg-blue-100 text-blue-700"
                                  : "bg-amber-100 text-amber-700"
                            }
                          >
                            {r.percentile}th
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}

      {!student && !isAdmin && (
        <div
          className="text-center text-muted-foreground py-16"
          data-ocid="performance.empty_state"
        >
          No student data available.
        </div>
      )}
    </div>
  );
}
