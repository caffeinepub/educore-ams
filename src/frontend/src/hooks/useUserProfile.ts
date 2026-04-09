import { useCallback, useState } from "react";

const PROFILE_KEY = "educore_user_profile";
const ADMIN_EMAILS_KEY = "educore_admin_emails";

export interface UserProfile {
  name: string;
  email: string;
  photoUrl: string;
}

const defaultProfile: UserProfile = { name: "", email: "", photoUrl: "" };

function loadProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) return { ...defaultProfile, ...JSON.parse(raw) };
  } catch {}
  return defaultProfile;
}

function loadAdminEmails(): string[] {
  try {
    const raw = localStorage.getItem(ADMIN_EMAILS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

export function useUserProfile() {
  const [profile, setProfile] = useState<UserProfile>(loadProfile);
  const [adminEmails, setAdminEmails] = useState<string[]>(loadAdminEmails);

  const saveProfile = useCallback((updated: UserProfile) => {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(updated));
    setProfile(updated);
  }, []);

  const saveAdminEmails = useCallback((emails: string[]) => {
    localStorage.setItem(ADMIN_EMAILS_KEY, JSON.stringify(emails));
    setAdminEmails(emails);
  }, []);

  return { profile, saveProfile, adminEmails, saveAdminEmails };
}
