"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { CheckCircle2, Clock, Printer, Trash2, RotateCcw, ArrowLeft, Edit2, Save, X } from "lucide-react";
import { toast } from "sonner";
import { formatDate, prettyRole } from "@/lib/utils";
import { registerParticipantSchema, type RegisterParticipantInput } from "@/lib/validations/participant";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import type { Participant } from "@/drizzle/schema";

interface ParticipantDetailClientProps {
  participant: Participant;
  userRole: string;
}

export function ParticipantDetailClient({ participant: initial, userRole }: ParticipantDetailClientProps) {
  const router = useRouter();
  const [participant, setParticipant] = useState(initial);
  const [editing, setEditing] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<RegisterParticipantInput>({
    resolver: zodResolver(registerParticipantSchema),
    defaultValues: {
      fullName: participant.fullName,
      email: participant.email,
      organisation: participant.organisation,
      phone: participant.phone ?? "",
      position: participant.position ?? "",
    },
  });

  const canEdit = userRole === "admin" || userRole === "registration_officer";
  const canDelete = userRole === "admin" || userRole === "registration_officer";

  const patch = async (body: Record<string, unknown>) => {
    const res = await fetch(`/api/participants/${participant.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const json = await res.json();
      throw new Error(json.error ?? "Operation failed");
    }
    return res.json() as Promise<Participant>;
  };

  const handleSave = async (data: RegisterParticipantInput) => {
    try {
      const updated = await patch(data);
      setParticipant(updated);
      setEditing(false);
      toast.success("Participant updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    }
  };

  const handleCheckIn = async () => {
    try {
      const updated = await patch({ action: "check-in" });
      setParticipant(updated);
      toast.success("Checked in successfully");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Check-in failed");
    }
  };

  const handlePrint = async () => {
    await patch({ action: "print-badge" });
    window.open(`/badge/${participant.id}?auto=1`, "_blank");
  };

  const handleDelete = async () => {
    const res = await fetch(`/api/participants/${participant.id}`, { method: "DELETE" });
    if (!res.ok) { toast.error("Delete failed"); return; }
    toast.success("Participant deleted");
    router.push("/participants");
  };

  const handleRestore = async () => {
    try {
      const updated = await patch({ action: "restore" });
      setParticipant(updated);
      toast.success("Participant restored");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Restore failed");
    }
  };

  const isDeleted = !!participant.deletedAt;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => router.push("/participants")}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        {isDeleted && <Badge variant="destructive">Deleted</Badge>}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between">
          <div>
            <CardTitle className="text-2xl">{participant.fullName}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1 font-mono">{participant.registrationNumber}</p>
          </div>
          <div className="flex gap-2">
            {participant.checkedInAt ? (
              <Badge variant="success"><CheckCircle2 className="mr-1 h-3 w-3" /> Checked In</Badge>
            ) : (
              <Badge variant="outline"><Clock className="mr-1 h-3 w-3" /> Pending</Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {editing ? (
            <form onSubmit={handleSubmit(handleSave)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 col-span-2">
                  <Label>Full Name</Label>
                  <Input {...register("fullName")} />
                  {errors.fullName && <p className="text-xs text-destructive">{errors.fullName.message}</p>}
                </div>
                <div className="space-y-2 col-span-2">
                  <Label>Email</Label>
                  <Input type="email" {...register("email")} />
                  {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
                </div>
                <div className="space-y-2 col-span-2">
                  <Label>Organisation</Label>
                  <Input {...register("organisation")} />
                  {errors.organisation && <p className="text-xs text-destructive">{errors.organisation.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input {...register("phone")} />
                </div>
                <div className="space-y-2">
                  <Label>Position</Label>
                  <Input {...register("position")} />
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={isSubmitting}><Save className="mr-2 h-4 w-4" /> Save</Button>
                <Button type="button" variant="outline" onClick={() => { setEditing(false); reset(); }}><X className="mr-2 h-4 w-4" /> Cancel</Button>
              </div>
            </form>
          ) : (
            <dl className="grid grid-cols-2 gap-4 text-sm">
              {[
                { label: "Email", value: participant.email },
                { label: "Organisation", value: participant.organisation },
                { label: "Phone", value: participant.phone ?? "—" },
                { label: "Position", value: participant.position ?? "—" },
                { label: "Type", value: participant.registrationType === "walk_in" ? "Walk-in" : "Online" },
                { label: "Registered", value: formatDate(participant.createdAt) },
                { label: "Checked In", value: participant.checkedInAt ? formatDate(participant.checkedInAt) : "Not yet" },
                { label: "Badge Prints", value: String(participant.badgePrintCount) },
              ].map(({ label, value }) => (
                <div key={label}>
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
                  <dd className="mt-1 font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </CardContent>
      </Card>

      {!isDeleted && (
        <div className="flex flex-wrap gap-3">
          {canEdit && !editing && (
            <Button variant="outline" onClick={() => setEditing(true)}>
              <Edit2 className="mr-2 h-4 w-4" /> Edit
            </Button>
          )}
          {!participant.checkedInAt && (
            <Button variant="success" onClick={handleCheckIn}>
              <CheckCircle2 className="mr-2 h-4 w-4" /> Check In
            </Button>
          )}
          <Button onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" /> Print Badge
          </Button>
          {canDelete && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="text-destructive hover:text-destructive">
                  <Trash2 className="mr-2 h-4 w-4" /> Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete participant?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will soft-delete <strong>{participant.fullName}</strong>. You can restore them later.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={handleDelete}>
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      )}

      {isDeleted && canDelete && (
        <Button variant="outline" onClick={handleRestore}>
          <RotateCcw className="mr-2 h-4 w-4" /> Restore Participant
        </Button>
      )}
    </motion.div>
  );
}
