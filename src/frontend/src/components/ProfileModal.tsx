import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Camera } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  useGetCallerUserProfile,
  useSaveCallerUserProfile,
} from "../hooks/useQueries";
import type { UserProfile } from "../hooks/useUserProfile";
import { useUserProfile } from "../hooks/useUserProfile";

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
}

export default function ProfileModal({ open, onClose }: ProfileModalProps) {
  const { profile, saveProfile } = useUserProfile();
  const { data: backendProfile } = useGetCallerUserProfile();
  const saveBackendProfile = useSaveCallerUserProfile();

  const [form, setForm] = useState<UserProfile>(profile);
  const [backendName, setBackendName] = useState(backendProfile?.name ?? "");
  const fileRef = useRef<HTMLInputElement>(null);

  // Sync form when modal opens
  useEffect(() => {
    if (open) {
      setForm(profile);
      setBackendName(backendProfile?.name ?? profile.name ?? "");
    }
  }, [open, profile, backendProfile]);

  const handleOpenChange = (o: boolean) => {
    if (!o) onClose();
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, photoUrl: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    // Save email and photo locally (no backend field for these)
    const updatedLocal: UserProfile = {
      ...form,
      name: backendName || form.name,
    };
    saveProfile(updatedLocal);

    // Save name and role to backend
    try {
      await saveBackendProfile.mutateAsync({
        name: backendName || form.name,
        role: backendProfile?.role ?? "User",
        linkedId: backendProfile?.linkedId ?? [],
      });
    } catch {
      // Backend save failed gracefully — local is still saved
    }

    toast.success("Profile updated");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md" data-ocid="profile.dialog">
        <DialogHeader>
          <DialogTitle>Edit Profile</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col items-center gap-3 mb-4">
          <div
            className="relative w-20 h-20 rounded-full overflow-hidden bg-blue-100 flex items-center justify-center cursor-pointer border-2 border-primary/30 hover:border-primary transition-all"
            onClick={() => fileRef.current?.click()}
            onKeyDown={(e) => e.key === "Enter" && fileRef.current?.click()}
          >
            {form.photoUrl ? (
              <img
                src={form.photoUrl}
                alt="Preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <Camera size={28} className="text-blue-400" />
            )}
            <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
              <Camera size={18} className="text-white" />
            </div>
          </div>
          <button
            type="button"
            className="text-xs text-primary underline"
            onClick={() => fileRef.current?.click()}
            data-ocid="profile.upload_button"
          >
            Change Photo
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handlePhotoChange}
          />
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="profile-name">Full Name</Label>
            <Input
              id="profile-name"
              value={backendName}
              onChange={(e) => setBackendName(e.target.value)}
              placeholder="Your name"
              data-ocid="profile.name_input"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="profile-email">Email</Label>
            <Input
              id="profile-email"
              type="email"
              value={form.email}
              onChange={(e) =>
                setForm((p) => ({ ...p, email: e.target.value }))
              }
              placeholder="your@email.com"
              data-ocid="profile.email_input"
            />
          </div>
          {backendProfile?.role && (
            <div className="space-y-1.5">
              <Label>Role</Label>
              <Input
                value={backendProfile.role}
                readOnly
                className="bg-muted cursor-not-allowed"
              />
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <Button
            variant="outline"
            onClick={onClose}
            data-ocid="profile.cancel_button"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={saveBackendProfile.isPending}
            data-ocid="profile.save_button"
          >
            {saveBackendProfile.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
