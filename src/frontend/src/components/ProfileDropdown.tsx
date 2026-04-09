import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogOut, User } from "lucide-react";
import { useGetCallerUserProfile } from "../hooks/useQueries";
import { useUserProfile } from "../hooks/useUserProfile";

interface ProfileDropdownProps {
  onLogout: () => void;
  onEditProfile: () => void;
}

export default function ProfileDropdown({
  onLogout,
  onEditProfile,
}: ProfileDropdownProps) {
  const { profile } = useUserProfile();
  const { data: backendProfile } = useGetCallerUserProfile();

  // Prefer backend name when available, fall back to local profile
  const displayName = backendProfile?.name || profile.name || "User";
  const displayEmail = profile.email;
  const displayPhoto = profile.photoUrl;

  const initials = displayName
    .split(" ")
    .map((w: string) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex items-center focus:outline-none"
          data-ocid="profile.open_modal_button"
          aria-label="User profile"
        >
          <Avatar className="h-8 w-8 flex-shrink-0 ring-2 ring-primary/30 hover:ring-primary transition-all cursor-pointer">
            {displayPhoto ? (
              <AvatarImage src={displayPhoto} alt={displayName} />
            ) : null}
            <AvatarFallback className="bg-blue-100 text-blue-700 text-xs font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-56"
        data-ocid="profile.dropdown_menu"
      >
        <div className="px-3 py-2">
          <p className="text-sm font-semibold truncate">{displayName}</p>
          {displayEmail && (
            <p className="text-xs text-muted-foreground truncate">
              {displayEmail}
            </p>
          )}
          {backendProfile?.role && (
            <p className="text-xs text-primary font-medium mt-0.5">
              {backendProfile.role}
            </p>
          )}
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={onEditProfile}
          data-ocid="profile.edit_button"
        >
          <User size={14} className="mr-2" />
          Edit Profile
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={onLogout}
          className="text-destructive focus:text-destructive"
          data-ocid="profile.delete_button"
        >
          <LogOut size={14} className="mr-2" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
