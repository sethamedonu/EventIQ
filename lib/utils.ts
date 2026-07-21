import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string | null): string {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

export function formatDateShort(date: Date | string | null): string {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(
    new Date(date)
  );
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function prettyRole(role: string): string {
  const map: Record<string, string> = {
    admin: "Admin",
    registration_officer: "Registration Officer",
    checkin_officer: "Check-in Officer",
  };
  return map[role] ?? role;
}

export function prettyAction(action: string): string {
  const map: Record<string, string> = {
    "participant.registered": "New online registration",
    "participant.walk_in_registered": "Walk-in registered",
    "participant.edited": "Participant edited",
    "participant.deleted": "Participant deleted",
    "participant.restored": "Participant restored",
    "participant.checked_in": "Participant checked in",
    "participant.checked_out": "Participant checked out",
    "badge.printed": "Badge printed",
    "user.login": "Coordinator signed in",
    "user.logout": "Coordinator signed out",
    "settings.updated": "Settings updated",
    "staff.created": "Staff member added",
    "staff.self_signup": "Staff self-signup",
    "staff.role_changed": "Staff role updated",
    "staff.disabled": "Staff account disabled",
    "staff.enabled": "Staff account enabled",
    "staff.password_reset": "Password reset sent",
  };
  return map[action] ?? action;
}
