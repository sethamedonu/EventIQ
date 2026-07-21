import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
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
    <div className="flex min-h-screen bg-background">
      <Sidebar userRole={session.user.role} userName={session.user.displayName} userEmail={session.user.email} />
      <main className="flex-1 lg:pl-64">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
          <ParticipantDetailClient participant={participant} userRole={session.user.role} />
        </div>
      </main>
    </div>
  );
}
