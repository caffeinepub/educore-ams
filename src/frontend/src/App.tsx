import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import { useSeedData } from "./hooks/useQueries";
import Attendance from "./pages/admin/Attendance";
import Courses from "./pages/admin/Courses";
import AdminDashboard from "./pages/admin/Dashboard";
import LMS from "./pages/admin/LMS";
import Library from "./pages/admin/Library";
import Students from "./pages/admin/Students";
import Teachers from "./pages/admin/Teachers";
import StudentDashboard from "./pages/student/StudentDashboard";
import TeacherDashboard from "./pages/teacher/TeacherDashboard";

type Role = "Admin" | "Teacher" | "Student";

const pageTitles: Record<string, string> = {
  Dashboard: "Dashboard",
  Students: "Student Management",
  Teachers: "Teacher Management",
  Library: "Library Management",
  Attendance: "Attendance Tracker",
  Courses: "Course Management",
  LMS: "Learning Management System",
  TeacherDashboard: "Teacher Dashboard",
  StudentDashboard: "Student Dashboard",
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

export default function App() {
  const [role, setRole] = useState<Role>("Admin");
  const [activePage, setActivePage] = useState<string>("Dashboard");

  const handleRoleChange = (newRole: Role) => {
    setRole(newRole);
    setActivePage(defaultPage(newRole));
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
        return <Library />;
      case "Attendance":
        return <Attendance />;
      case "Courses":
        return <Courses />;
      case "LMS":
        return <LMS />;
      case "TeacherDashboard":
        return <TeacherDashboard />;
      case "StudentDashboard":
        return <StudentDashboard />;
      default:
        return <AdminDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SeedInitializer />
      <Sidebar role={role} activePage={activePage} onNavigate={setActivePage} />
      <TopBar
        role={role}
        onRoleChange={handleRoleChange}
        pageTitle={pageTitles[activePage] ?? activePage}
      />
      <main className="ml-60 pt-16 min-h-screen">
        <div className="p-6">{renderPage()}</div>
      </main>
      <Toaster />
    </div>
  );
}
