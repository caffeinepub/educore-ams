import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Bell } from "lucide-react";

type Role = "Admin" | "Teacher" | "Student";

interface TopBarProps {
  role: Role;
  onRoleChange: (role: Role) => void;
  pageTitle: string;
}

const roleColors: Record<Role, string> = {
  Admin: "bg-blue-100 text-blue-700",
  Teacher: "bg-emerald-100 text-emerald-700",
  Student: "bg-purple-100 text-purple-700",
};

const roleInitials: Record<Role, string> = {
  Admin: "AD",
  Teacher: "TC",
  Student: "ST",
};

export default function TopBar({ role, onRoleChange, pageTitle }: TopBarProps) {
  return (
    <header className="fixed top-0 right-0 left-60 h-16 bg-white border-b border-border flex items-center px-6 justify-between z-10">
      <h1 className="text-lg font-semibold text-foreground">{pageTitle}</h1>

      <div className="flex items-center gap-3">
        <button
          type="button"
          className="p-2 rounded-lg hover:bg-muted transition-colors"
          data-ocid="topbar.bell.button"
        >
          <Bell size={18} className="text-muted-foreground" />
        </button>

        <Select value={role} onValueChange={(v) => onRoleChange(v as Role)}>
          <SelectTrigger className="w-36" data-ocid="topbar.role.select">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Admin">Admin</SelectItem>
            <SelectItem value="Teacher">Teacher</SelectItem>
            <SelectItem value="Student">Student</SelectItem>
          </SelectContent>
        </Select>

        <Avatar className="h-8 w-8">
          <AvatarFallback
            className={`text-xs font-semibold ${roleColors[role]}`}
          >
            {roleInitials[role]}
          </AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
