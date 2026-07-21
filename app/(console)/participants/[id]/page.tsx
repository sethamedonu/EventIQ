import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { getParticipantById } from "@/lib/services/participant";
import { ParticipantDetailClient } from "@/components/shared/participant-detail-client";

export const metadata: Metadata = { title: "Participant" };

export default async function ParticipantDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) redirect("/auth");

  const { id } = await params;
  const participant = await getParticipantById(id);
  if (!participant) notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <ParticipantDetailClient participant={participant} userRole={session.user.role} />
    </div>
  );
}
