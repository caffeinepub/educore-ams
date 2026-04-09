import {
  Baby,
  BarChart2,
  Bell,
  BookMarked,
  BookOpen,
  Calendar,
  CalendarCheck,
  CalendarClock,
  ClipboardList,
  CreditCard,
  FileText,
  GraduationCap,
  KeyRound,
  LayoutDashboard,
  Library,
  LogOut,
  Megaphone,
  MessageSquare,
  Settings,
  Shield,
  Star,
  TrendingUp,
  Trophy,
  Users,
  Video,
} from "lucide-react";
import type { Role } from "../App";

interface SidebarProps {
  role: Role;
  activePage: string;
  onNavigate: (page: string) => void;
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
  principal?: string;
  unreadMessages?: number;
  unreadReminders?: number;
  schoolName?: string;
  logoUrl?: string;
  primaryColor?: string;
}

const adminNav = [
  { label: "Dashboard", page: "Dashboard", icon: LayoutDashboard },
  { label: "Students", page: "Students", icon: Users },
  { label: "Teachers", page: "Teachers", icon: GraduationCap },
  { label: "Library", page: "Library", icon: BookOpen },
  { label: "Attendance", page: "Attendance", icon: CalendarCheck },
  { label: "Courses", page: "Courses", icon: BookMarked },
  { label: "LMS", page: "LMS", icon: Megaphone },
  { label: "Grades", page: "Grades", icon: Star },
  { label: "Exams", page: "Exams", icon: ClipboardList },
  { label: "Exam Results", page: "ExamResults", icon: Trophy },
  { label: "Fees", page: "Fees", icon: CreditCard },
  { label: "Timetable", page: "Timetable", icon: CalendarClock },
  { label: "Calendar", page: "Calendar", icon: Calendar },
  { label: "Study Materials", page: "StudyMaterials", icon: FileText },
  { label: "Messages", page: "Messaging", icon: MessageSquare },
  { label: "Disciplinary", page: "DisciplinaryRecords", icon: Shield },
  { label: "Report Cards", page: "ReportCard", icon: FileText },
  { label: "Analytics", page: "Analytics", icon: BarChart2 },
  { label: "Notifications", page: "Notifications", icon: Bell },
  { label: "Parents", page: "Parents", icon: Baby },
  { label: "Credentials", page: "Credentials", icon: KeyRound },
  { label: "Settings", page: "Settings", icon: Settings },
];

const teacherNav = [
  { label: "Dashboard", page: "TeacherDashboard", icon: LayoutDashboard },
  { label: "Timetable", page: "TeacherTimetable", icon: CalendarClock },
  { label: "Grades", page: "TeacherGrades", icon: Star },
  { label: "Exams", page: "TeacherExams", icon: ClipboardList },
  { label: "Exam Results", page: "ExamResults", icon: Trophy },
  { label: "Library", page: "Library", icon: Library },
  { label: "Calendar", page: "TeacherCalendar", icon: Calendar },
  { label: "Study Materials", page: "TeacherMaterials", icon: FileText },
  { label: "Messages", page: "TeacherMessaging", icon: MessageSquare },
  { label: "Video Call", page: "WebRTCCall", icon: Video },
];

const studentNav = [
  { label: "Dashboard", page: "StudentDashboard", icon: LayoutDashboard },
  { label: "My Courses", page: "StudentCourses", icon: BookMarked },
  { label: "My Grades", page: "StudentGrades", icon: Star },
  { label: "My Schedule", page: "StudentSchedule", icon: Calendar },
  { label: "Library", page: "StudentLibrary", icon: BookOpen },
  { label: "Assignments", page: "StudentAssignments", icon: ClipboardList },
  { label: "Calendar", page: "StudentCalendar", icon: Calendar },
  { label: "Study Materials", page: "StudentMaterials", icon: FileText },
  { label: "Messages", page: "StudentMessaging", icon: MessageSquare },
  { label: "Performance", page: "StudentPerformance", icon: TrendingUp },
  { label: "Video Call", page: "WebRTCCall", icon: Video },
];

const parentNav = [
  { label: "Dashboard", page: "ParentDashboard", icon: Baby },
  { label: "Messages", page: "ParentMessaging", icon: MessageSquare },
  { label: "Calendar", page: "ParentCalendar", icon: Calendar },
];

function NavItems({
  items,
  activePage,
  onNavigate,
  unreadMessages,
  unreadReminders,
  activeColor,
}: {
  items: {
    label: string;
    page: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
  }[];
  activePage: string;
  onNavigate: (page: string) => void;
  unreadMessages?: number;
  unreadReminders?: number;
  activeColor: string;
}) {
  return (
    <>
      {items.map(({ label, page, icon: Icon }) => {
        const isActive = activePage === page;
        const isMessages = page.toLowerCase().includes("messaging");
        return (
          <button
            type="button"
            key={page}
            data-ocid={`nav.${page.toLowerCase()}.link`}
            onClick={() => onNavigate(page)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
              isActive
                ? "text-white"
                : "text-slate-400 hover:text-white hover:bg-white/5"
            }`}
            style={isActive ? { backgroundColor: activeColor } : {}}
          >
            <Icon size={16} />
            <span className="flex-1 text-left">{label}</span>
            {isMessages && unreadMessages && unreadMessages > 0 ? (
              <span className="bg-blue-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                {unreadMessages > 9 ? "9+" : unreadMessages}
              </span>
            ) : null}
            {page === "Notifications" &&
            unreadReminders &&
            unreadReminders > 0 ? (
              <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                {unreadReminders > 9 ? "9+" : unreadReminders}
              </span>
            ) : null}
          </button>
        );
      })}
    </>
  );
}

export default function Sidebar({
  role,
  activePage,
  onNavigate,
  isOpen,
  onClose,
  onLogout,
  principal,
  unreadMessages,
  unreadReminders,
  schoolName,
  logoUrl,
  primaryColor,
}: SidebarProps) {
  const navItems =
    role === "Admin"
      ? adminNav
      : role === "Teacher"
        ? teacherNav
        : role === "Parent"
          ? parentNav
          : studentNav;

  const activeColor = primaryColor || "#2563EB";
  const displayName = schoolName || "EduCore AMS";

  const sidebarContent = (
    <aside
      className={`fixed left-0 top-0 h-screen w-60 flex flex-col z-50 transition-transform duration-300 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      } md:translate-x-0`}
      style={{ backgroundColor: "#0F172A" }}
    >
      <div
        className="px-6 py-5 border-b flex-shrink-0"
        style={{ borderColor: "rgba(255,255,255,0.08)" }}
      >
        <div className="flex items-center gap-2">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={displayName}
              className="w-8 h-8 rounded-lg object-contain bg-white/10 flex-shrink-0"
            />
          ) : (
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: activeColor }}
            >
              <GraduationCap size={16} className="text-white" />
            </div>
          )}
          <span className="text-white font-bold text-sm tracking-wide truncate">
            {displayName}
          </span>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <NavItems
          items={navItems}
          activePage={activePage}
          onNavigate={onNavigate}
          unreadMessages={unreadMessages}
          unreadReminders={unreadReminders}
          activeColor={activeColor}
        />
      </nav>

      <div
        className="px-4 py-4 border-t flex-shrink-0 space-y-3"
        style={{ borderColor: "rgba(255,255,255,0.08)" }}
      >
        {principal && (
          <p className="text-slate-500 text-xs truncate" title={principal}>
            {principal.slice(0, 10)}...{principal.slice(-5)}
          </p>
        )}
        <p className="text-slate-500 text-xs">{role} Portal</p>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-white/5 transition-all"
          data-ocid="nav.logout.button"
        >
          <LogOut size={14} />
          Sign Out
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {sidebarContent}
      {isOpen && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 bg-black/60 z-40 md:hidden w-full border-0 p-0 cursor-default"
          onClick={onClose}
          onKeyDown={(e) => e.key === "Escape" && onClose()}
          tabIndex={-1}
        />
      )}
    </>
  );
}
