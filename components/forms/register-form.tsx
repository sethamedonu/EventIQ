"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Loader2 } from "lucide-react";
import { registerParticipantSchema, type RegisterParticipantInput } from "@/lib/validations/participant";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface RegisterFormProps {
  eventName: string;
}

export function RegisterForm({ eventName }: RegisterFormProps) {
  const [success, setSuccess] = useState<{ registrationNumber: string; fullName: string } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    reset,
  } = useForm<RegisterParticipantInput>({
    resolver: zodResolver(registerParticipantSchema),
  });

  const onSubmit = async (data: RegisterParticipantInput) => {
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const json = await res.json();

    if (!res.ok) {
      setError("root", { message: json.error ?? "Registration failed. Please try again." });
      return;
    }

    setSuccess({ registrationNumber: json.registrationNumber, fullName: json.fullName });
  };

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-xl border border-border bg-card p-8 text-center shadow-sm"
      >
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/15">
          <CheckCircle2 className="h-8 w-8 text-success" />
        </div>
        <h2 className="text-2xl font-bold">You&apos;re registered!</h2>
        <p className="mt-2 text-muted-foreground">Welcome, {success.fullName}</p>
        <div className="mt-6 rounded-lg bg-muted p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Your Registration Number</p>
          <p className="mt-1 text-2xl font-bold font-mono text-primary">{success.registrationNumber}</p>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          Please save your registration number. You will need it to check in at the event.
        </p>
        <Button className="mt-6 w-full" variant="outline" onClick={() => { setSuccess(null); reset(); }}>
          Register Another Person
        </Button>
      </motion.div>
    );
  }

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle>Register for {eventName}</CardTitle>
        <CardDescription>All fields marked with * are required.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fullName">Full Name *</Label>
            <Input id="fullName" placeholder="John Doe" {...register("fullName")} />
            {errors.fullName && <p className="text-xs text-destructive">{errors.fullName.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email Address *</Label>
            <Input id="email" type="email" placeholder="john@example.com" {...register("email")} />
            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="organisation">Organisation *</Label>
            <Input id="organisation" placeholder="Your company or institution" {...register("organisation")} />
            {errors.organisation && <p className="text-xs text-destructive">{errors.organisation.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input id="phone" type="tel" placeholder="+1 234 567 8900" {...register("phone")} />
            {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="position">Position / Title</Label>
            <Input id="position" placeholder="e.g. Senior Manager" {...register("position")} />
            {errors.position && <p className="text-xs text-destructive">{errors.position.message}</p>}
          </div>

          {errors.root && (
            <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {errors.root.message}
            </div>
          )}

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Registering…</> : "Register"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
