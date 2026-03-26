import {
  BookMarked,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  LayoutDashboard,
  Megaphone,
  Users,
} from "lucide-react";

type Role = "Admin" | "Teacher" | "Student";
type AdminPage =
  | "Dashboard"
  | "Students"
  | "Teachers"
  | "Library"
  | "Attendance"
  | "Courses"
  | "LMS";

interface SidebarProps {
  role: Role;
  activePage: string;
  onNavigate: (page: string) => void;
}

const adminNav: {
  label: AdminPage;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}[] = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Students", icon: Users },
  { label: "Teachers", icon: GraduationCap },
  { label: "Library", icon: BookOpen },
  { label: "Attendance", icon: CalendarCheck },
  { label: "Courses", icon: BookMarked },
  { label: "LMS", icon: Megaphone },
];

export default function Sidebar({
  role,
  activePage,
  onNavigate,
}: SidebarProps) {
  const navItems = role === "Admin" ? adminNav : [];

  return (
    <aside
      className="fixed left-0 top-0 h-screen w-60 flex flex-col"
      style={{ backgroundColor: "#0F172A" }}
    >
      <div
        className="px-6 py-5 border-b"
        style={{ borderColor: "rgba(255,255,255,0.08)" }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: "#2563EB" }}
          >
            <GraduationCap size={16} className="text-white" />
          </div>
          <span className="text-white font-bold text-sm tracking-wide">
            EduCore AMS
          </span>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ label, icon: Icon }) => {
          const isActive = activePage === label;
          return (
            <button
              type="button"
              key={label}
              data-ocid={`nav.${label.toLowerCase()}.link`}
              onClick={() => onNavigate(label)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? "text-white"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              }`}
              style={isActive ? { backgroundColor: "#2563EB" } : {}}
            >
              <Icon size={16} />
              {label}
            </button>
          );
        })}

        {role === "Teacher" && (
          <button
            type="button"
            data-ocid="nav.teacher_dashboard.link"
            onClick={() => onNavigate("TeacherDashboard")}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white"
            style={{ backgroundColor: "#2563EB" }}
          >
            <LayoutDashboard size={16} />
            Dashboard
          </button>
        )}

        {role === "Student" && (
          <button
            type="button"
            data-ocid="nav.student_dashboard.link"
            onClick={() => onNavigate("StudentDashboard")}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white"
            style={{ backgroundColor: "#2563EB" }}
          >
            <LayoutDashboard size={16} />
            Dashboard
          </button>
        )}
      </nav>

      <div
        className="px-6 py-4 border-t"
        style={{ borderColor: "rgba(255,255,255,0.08)" }}
      >
        <p className="text-slate-500 text-xs">{role} Portal</p>
      </div>
    </aside>
  );
}
