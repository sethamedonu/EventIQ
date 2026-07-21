import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { getParticipantById } from "@/lib/services/participant";
import { getEventSettings } from "@/lib/services/settings";
import { BadgePrint } from "@/components/shared/badge-print";

export default async function BadgePage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) redirect("/auth");

  const { id } = await params;
  const [participant, settings] = await Promise.all([
    getParticipantById(id),
    getEventSettings(),
  ]);

  if (!participant) notFound();

  return <BadgePrint participant={participant} settings={settings} />;
}
