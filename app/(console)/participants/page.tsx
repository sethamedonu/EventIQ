import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ParticipantsClient } from "@/components/shared/participants-client";

export const metadata: Metadata = { title: "Participants" };

export default async function ParticipantsPage() {
  const session = await auth();
  if (!session) redirect("/auth");
  return <ParticipantsClient userRole={session.user.role} />;
}
