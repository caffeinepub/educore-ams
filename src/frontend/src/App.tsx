import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useSeedData } from "./hooks/useQueries";
import LoginPage from "./pages/LoginPage";
import Attendance from "./pages/admin/Attendance";
import Courses from "./pages/admin/Courses";
import AdminDashboard from "./pages/admin/Dashboard";
import Exams from "./pages/admin/Exams";
import Fees from "./pages/admin/Fees";
import Grades from "./pages/admin/Grades";
import LMS from "./pages/admin/LMS";
import Library from "./pages/admin/Library";
import Notifications from "./pages/admin/Notifications";
import Students from "./pages/admin/Students";
import Teachers from "./pages/admin/Teachers";
import Timetable from "./pages/admin/Timetable";
import StudentDashboard from "./pages/student/StudentDashboard";
import TeacherDashboard from "./pages/teacher/TeacherDashboard";

export type Role = "Admin" | "Teacher" | "Student";

const pageTitles: Record<string, string> = {
  Dashboard: "Dashboard",
  Students: "Student Management",
  Teachers: "Teacher Management",
  Library: "Library Management",
  Attendance: "Attendance Tracker",
  Courses: "Course Management",
  LMS: "Learning Management System",
  Grades: "Grade Management",
  Exams: "Exam Management",
  Fees: "Fee Management",
  Timetable: "Timetable",
  Notifications: "Notifications",
  TeacherDashboard: "Teacher Dashboard",
  TeacherTimetable: "My Timetable",
  TeacherGrades: "Grade Entry",
  TeacherExams: "Exams",
  StudentDashboard: "Student Dashboard",
  StudentGrades: "My Grades",
  StudentSchedule: "My Schedule",
  StudentLibrary: "Library",
  StudentAssignments: "Assignments",
  StudentCourses: "My Courses",
};

function defaultPage(role: Role): string {
  if (role === "Teacher") return "TeacherDashboard";
  if (role === "Student") return "StudentDashboard";
  return "Dashboard";
}

function SeedInitializer() {
  useSeedData();
  return null;
}

function LoadingScreen() {
  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ background: "#0F172A" }}
    >
      <div className="flex flex-col items-center gap-4">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: "#2563EB" }}
        >
          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
        </div>
        <p className="text-slate-400 text-sm">Loading EduCore AMS...</p>
      </div>
    </div>
  );
}

export default function App() {
  const [role, setRole] = useState<Role>("Admin");
  const [activePage, setActivePage] = useState<string>("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { identity, isInitializing, clear } = useInternetIdentity();
  const isLoggedIn = !!identity;

  const handleRoleChange = (newRole: Role) => {
    setRole(newRole);
    setActivePage(defaultPage(newRole));
  };

  const handleNavigate = (page: string) => {
    setActivePage(page);
    setSidebarOpen(false);
  };

  const renderPage = () => {
    switch (activePage) {
      case "Dashboard":
        return <AdminDashboard />;
      case "Students":
        return <Students />;
      case "Teachers":
        return <Teachers />;
      case "Library":
      case "StudentLibrary":
        return <Library />;
      case "Attendance":
        return <Attendance />;
      case "Courses":
        return <Courses />;
      case "LMS":
        return <LMS />;
      case "Grades":
      case "TeacherGrades":
        return <Grades />;
      case "Exams":
      case "TeacherExams":
        return <Exams />;
      case "Fees":
        return <Fees />;
      case "Timetable":
      case "TeacherTimetable":
      case "StudentSchedule":
        return <Timetable />;
      case "Notifications":
        return <Notifications />;
      case "TeacherDashboard":
        return <TeacherDashboard defaultTab="overview" />;
      case "StudentDashboard":
        return <StudentDashboard defaultTab="overview" />;
      case "StudentGrades":
        return <StudentDashboard defaultTab="grades" />;
      case "StudentAssignments":
        return <StudentDashboard defaultTab="assignments" />;
      case "StudentCourses":
        return <StudentDashboard defaultTab="courses" />;
      default:
        return <AdminDashboard />;
    }
  };

  if (isInitializing) return <LoadingScreen />;
  if (!isLoggedIn) return <LoginPage />;

  return (
    <div className="min-h-screen bg-background">
      <SeedInitializer />
      <Sidebar
        role={role}
        activePage={activePage}
        onNavigate={handleNavigate}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={clear}
        principal={identity?.getPrincipal().toString()}
      />
      <TopBar
        role={role}
        onRoleChange={handleRoleChange}
        pageTitle={pageTitles[activePage] ?? activePage}
        onMenuToggle={() => setSidebarOpen((o) => !o)}
      />
      <main className="md:ml-60 pt-16 min-h-screen">
        <div className="p-4 md:p-6">{renderPage()}</div>
      </main>
      <Toaster />
    </div>
  );
}
