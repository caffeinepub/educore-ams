import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  useAttendance,
  useFees,
  useGrades,
  useStudents,
} from "../../hooks/useQueries";

const _COLORS = ["#2563eb", "#16a34a", "#dc2626", "#d97706", "#7c3aed"];

export default function Analytics() {
  const { data: students } = useStudents();
  const { data: grades } = useGrades();
  const { data: attendance } = useAttendance();
  const { data: fees } = useFees();

  // Students per grade level
  const gradeMap: Record<string, number> = {};
  for (const s of students ?? []) {
    gradeMap[`Grade ${s.grade}`] = (gradeMap[`Grade ${s.grade}`] ?? 0) + 1;
  }
  const gradeData = Object.entries(gradeMap).map(([name, value]) => ({
    name,
    value,
  }));

  // Attendance distribution
  const attMap: Record<string, number> = { Present: 0, Absent: 0, Late: 0 };
  for (const a of attendance ?? []) {
    attMap[a.status] = (attMap[a.status] ?? 0) + 1;
  }
  const attData = Object.entries(attMap).map(([name, value]) => ({
    name,
    value,
  }));

  // Fee collection
  const feePaid = (fees ?? [])
    .filter((f) => f.status === "paid")
    .reduce((s, f) => s + f.amount, 0);
  const feePending = (fees ?? [])
    .filter((f) => f.status !== "paid")
    .reduce((s, f) => s + f.amount, 0);
  const feeData = [
    { name: "Paid", amount: feePaid },
    { name: "Pending/Overdue", amount: feePending },
  ];

  // Grade score distribution
  const scoreData = (grades ?? [])
    .map((g, i) => ({
      name: `#${i + 1}`,
      score: g.score,
    }))
    .slice(0, 20);

  const avgScore = grades?.length
    ? (grades.reduce((s, g) => s + g.score, 0) / grades.length).toFixed(1)
    : "N/A";

  const presentPct = attendance?.length
    ? Math.round((attMap.Present / attendance.length) * 100)
    : 0;

  return (
    <div className="space-y-6" data-ocid="analytics.page">
      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: "Total Students",
            value: students?.length ?? 0,
            color: "text-blue-600",
          },
          {
            label: "Avg Score",
            value: `${avgScore}%`,
            color: "text-emerald-600",
          },
          {
            label: "Attendance Rate",
            value: `${presentPct}%`,
            color: "text-purple-600",
          },
          {
            label: "Fees Collected",
            value: `$${feePaid.toLocaleString()}`,
            color: "text-amber-600",
          },
        ].map(({ label, value, color }) => (
          <Card
            key={label}
            className="rounded-xl border border-border shadow-xs"
          >
            <CardContent className="p-5">
              <p className={`text-2xl font-bold ${color}`}>{value}</p>
              <p className="text-sm text-muted-foreground mt-1">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Students per grade */}
        <Card className="rounded-xl border border-border shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Students per Grade Level
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={gradeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Attendance distribution */}
        <Card className="rounded-xl border border-border shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Attendance Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={attData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={70}
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {attData.map((entry, i) => (
                    <Cell
                      key={entry.name}
                      fill={["#16a34a", "#dc2626", "#d97706"][i % 3]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Fee collection */}
        <Card className="rounded-xl border border-border shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Fee Collection Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={feeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(v) => [
                    `$${Number(v).toLocaleString()}`,
                    "Amount",
                  ]}
                />
                <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                  {feeData.map((entry, i) => (
                    <Cell
                      key={entry.name}
                      fill={i === 0 ? "#16a34a" : "#dc2626"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Grade score trend */}
        <Card className="rounded-xl border border-border shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Grade Score Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={scoreData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#2563eb"
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
