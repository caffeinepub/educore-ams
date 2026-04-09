import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Bell, Menu } from "lucide-react";
import type { Role } from "../App";
import { useNotifications } from "../hooks/useQueries";
import ProfileDropdown from "./ProfileDropdown";

interface TopBarProps {
  role: Role;
  onRoleChange: (role: Role) => void;
  pageTitle: string;
  onMenuToggle: () => void;
  onLogout: () => void;
  onEditProfile: () => void;
}

export default function TopBar({
  role,
  onRoleChange,
  pageTitle,
  onMenuToggle,
  onLogout,
  onEditProfile,
}: TopBarProps) {
  const { data: notifications } = useNotifications();
  const notifCount = notifications?.length ?? 0;

  return (
    <header className="fixed top-0 right-0 left-0 md:left-60 h-16 bg-card/95 backdrop-blur-sm border-b border-border shadow-sm flex items-center px-3 md:px-6 justify-between z-30">
      <div className="flex items-center gap-2 md:gap-3 min-w-0 flex-1">
        <button
          type="button"
          className="p-2 rounded-lg hover:bg-muted transition-colors md:hidden flex-shrink-0"
          onClick={onMenuToggle}
          data-ocid="topbar.menu.button"
          aria-label="Toggle menu"
        >
          <Menu size={18} className="text-muted-foreground" />
        </button>
        <h1 className="text-base md:text-lg font-bold md:font-semibold text-foreground truncate">
          {pageTitle}
        </h1>
      </div>

      <div className="flex items-center gap-1.5 md:gap-3 flex-shrink-0">
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="relative p-2 rounded-lg hover:bg-muted transition-colors"
              data-ocid="topbar.bell.button"
            >
              <Bell size={18} className="text-muted-foreground" />
              {notifCount > 0 && (
                <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center text-[10px] bg-blue-600 text-white hover:bg-blue-600">
                  {notifCount > 9 ? "9+" : notifCount}
                </Badge>
              )}
            </button>
          </PopoverTrigger>
          <PopoverContent
            className="w-80 p-0"
            align="end"
            data-ocid="topbar.notifications.popover"
          >
            <div className="px-4 py-3 border-b border-border">
              <p className="font-semibold text-sm">Notifications</p>
              <p className="text-xs text-muted-foreground">
                {notifCount} total
              </p>
            </div>
            <div className="divide-y divide-border max-h-72 overflow-y-auto">
              {!notifications || notifications.length === 0 ? (
                <div className="py-6 text-center text-muted-foreground text-sm">
                  No notifications
                </div>
              ) : (
                notifications.slice(0, 5).map((n, i) => (
                  <div
                    key={String(n.notificationId)}
                    className="px-4 py-3"
                    data-ocid={`topbar.notification.item.${i + 1}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {n.title}
                        </p>
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                          {n.message}
                        </p>
                      </div>
                      <Badge
                        variant="secondary"
                        className="text-[10px] flex-shrink-0"
                      >
                        {n.targetRole}
                      </Badge>
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-1">
                      {n.createdAt}
                    </p>
                  </div>
                ))
              )}
            </div>
          </PopoverContent>
        </Popover>

        <Select value={role} onValueChange={(v) => onRoleChange(v as Role)}>
          <SelectTrigger
            className="w-24 md:w-36"
            data-ocid="topbar.role.select"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Admin">Admin</SelectItem>
            <SelectItem value="Teacher">Teacher</SelectItem>
            <SelectItem value="Student">Student</SelectItem>
            <SelectItem value="Parent">Parent</SelectItem>
          </SelectContent>
        </Select>

        <ProfileDropdown onLogout={onLogout} onEditProfile={onEditProfile} />
      </div>
    </header>
  );
}
