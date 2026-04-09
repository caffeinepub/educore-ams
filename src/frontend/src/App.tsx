import { Toaster } from "@/components/ui/sonner";
import { useEffect, useState } from "react";
import ProfileModal from "./components/ProfileModal";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useSchoolSettings, useSeedData } from "./hooks/useQueries";
import { useUserProfile } from "./hooks/useUserProfile";
import LoginPage from "./pages/LoginPage";
import Messaging from "./pages/Messaging";
import WebRTCCall from "./pages/WebRTCCall";
import Analytics from "./pages/admin/Analytics";
import Attendance from "./pages/admin/Attendance";
import CalendarPage from "./pages/admin/Calendar";
import Courses from "./pages/admin/Courses";
import Credentials from "./pages/admin/Credentials";
import AdminDashboard from "./pages/admin/Dashboard";
import DisciplinaryRecords from "./pages/admin/DisciplinaryRecords";
import ExamResults from "./pages/admin/ExamResults";
import Exams from "./pages/admin/Exams";
import Fees from "./pages/admin/Fees";
import Grades from "./pages/admin/Grades";
import LMS from "./pages/admin/LMS";
import Library from "./pages/admin/Library";
import Notifications from "./pages/admin/Notifications";
import Parents from "./pages/admin/Parents";
import ReportCard from "./pages/admin/ReportCard";
import Settings from "./pages/admin/Settings";
import Students from "./pages/admin/Students";
import StudyMaterials from "./pages/admin/StudyMaterials";
import Teachers from "./pages/admin/Teachers";
import Timetable from "./pages/admin/Timetable";
import ParentDashboard from "./pages/parent/ParentDashboard";
import PerformanceTracker from "./pages/student/PerformanceTracker";
import StudentDashboard from "./pages/student/StudentDashboard";
import TeacherDashboard from "./pages/teacher/TeacherDashboard";

export type Role = "Admin" | "Teacher" | "Student" | "Parent";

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
  ExamResults: "Exam Results",
  Fees: "Fee Management",
  Timetable: "Timetable",
  Notifications: "Notifications",
  Calendar: "School Calendar",
  StudyMaterials: "Study Materials",
  Messaging: "Messages",
  DisciplinaryRecords: "Disciplinary Records",
  ReportCard: "Report Cards",
  Analytics: "Analytics Dashboard",
  Settings: "School Settings",
  Parents: "Parent Management",
  Credentials: "User Credentials",
  WebRTCCall: "Video Communication",
  TeacherDashboard: "Teacher Dashboard",
  TeacherTimetable: "My Timetable",
  TeacherGrades: "Grade Entry",
  TeacherExams: "Exams",
  TeacherCalendar: "School Calendar",
  TeacherMaterials: "Study Materials",
  TeacherMessaging: "Messages",
  StudentDashboard: "Student Dashboard",
  StudentGrades: "My Grades",
  StudentSchedule: "My Schedule",
  StudentLibrary: "Library",
  StudentAssignments: "Assignments",
  StudentCourses: "My Courses",
  StudentCalendar: "School Calendar",
  StudentMaterials: "Study Materials",
  StudentMessaging: "Messages",
  StudentPerformance: "Performance Tracker",
  ParentDashboard: "Parent Portal",
  ParentMessaging: "Messages",
  ParentCalendar: "School Calendar",
};

function defaultPage(role: Role): string {
  if (role === "Teacher") return "TeacherDashboard";
  if (role === "Student") return "StudentDashboard";
  if (role === "Parent") return "ParentDashboard";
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

function AppContent({
  identity,
  clear,
}: {
  identity: NonNullable<ReturnType<typeof useInternetIdentity>["identity"]>;
  clear: () => void;
}) {
  const [role, setRole] = useState<Role>("Admin");
  const [activePage, setActivePage] = useState<string>("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const { profile, adminEmails } = useUserProfile();
  const { data: schoolSettings } = useSchoolSettings();

  // Auto-promote to Admin if email matches admin emails list
  useEffect(() => {
    if (profile.email && adminEmails.includes(profile.email)) {
      setRole("Admin");
    }
  }, [profile.email, adminEmails]);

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
      case "ExamResults":
        return <ExamResults />;
      case "Fees":
        return <Fees />;
      case "Timetable":
      case "TeacherTimetable":
      case "StudentSchedule":
        return <Timetable />;
      case "Notifications":
        return <Notifications />;
      case "Calendar":
      case "TeacherCalendar":
      case "StudentCalendar":
      case "ParentCalendar":
        return <CalendarPage role={role} />;
      case "StudyMaterials":
      case "TeacherMaterials":
      case "StudentMaterials":
        return <StudyMaterials role={role} />;
      case "Messaging":
      case "TeacherMessaging":
      case "StudentMessaging":
      case "ParentMessaging":
        return <Messaging role={role} />;
      case "DisciplinaryRecords":
        return <DisciplinaryRecords />;
      case "ReportCard":
        return <ReportCard />;
      case "Analytics":
        return <Analytics />;
      case "Settings":
        return <Settings />;
      case "Parents":
        return <Parents />;
      case "Credentials":
        return <Credentials />;
      case "WebRTCCall":
        return <WebRTCCall role={role} />;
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
      case "StudentPerformance":
        return <PerformanceTracker role={role} />;
      case "ParentDashboard":
        return <ParentDashboard />;
      default:
        return <AdminDashboard />;
    }
  };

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
        schoolName={schoolSettings?.schoolName}
        logoUrl={schoolSettings?.logoUrl || undefined}
        primaryColor={schoolSettings?.primaryColor || undefined}
      />
      <TopBar
        role={role}
        onRoleChange={handleRoleChange}
        pageTitle={pageTitles[activePage] ?? activePage}
        onMenuToggle={() => setSidebarOpen((o) => !o)}
        onLogout={clear}
        onEditProfile={() => setProfileModalOpen(true)}
      />
      <main className="md:ml-60 pt-16 min-h-screen">
        <div className="p-4 md:p-6">{renderPage()}</div>
      </main>
      <ProfileModal
        open={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
      />
      <Toaster />
    </div>
  );
}

export default function App() {
  const { identity, isInitializing, clear } = useInternetIdentity();
  const isLoggedIn = !!identity;

  if (isInitializing) return <LoadingScreen />;
  if (!isLoggedIn) return <LoginPage />;

  return <AppContent identity={identity} clear={clear} />;
}
