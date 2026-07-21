"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, Printer } from "lucide-react";
import { registerParticipantSchema, type RegisterParticipantInput } from "@/lib/validations/participant";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function WalkInForm() {
  const [result, setResult] = useState<{ id: string; registrationNumber: string; fullName: string } | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting }, setError, reset } = useForm<RegisterParticipantInput>({
    resolver: zodResolver(registerParticipantSchema),
  });

  const onSubmit = async (data: RegisterParticipantInput) => {
    const res = await fetch("/api/participants", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) {
      setError("root", { message: json.error ?? "Registration failed." });
      return;
    }
    setResult(json);
  };

  if (result) {
    return (
      <Card>
        <CardContent className="pt-6 text-center space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/15">
            <CheckCircle2 className="h-8 w-8 text-success" />
          </div>
          <h2 className="text-xl font-bold">Registered!</h2>
          <p className="text-muted-foreground">{result.fullName}</p>
          <div className="rounded-lg bg-muted p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Registration Number</p>
            <p className="mt-1 text-2xl font-bold font-mono text-primary">{result.registrationNumber}</p>
          </div>
          <div className="flex gap-3 justify-center pt-2">
            <Button onClick={() => window.open(`/badge/${result.id}?auto=1`, "_blank")}>
              <Printer className="mr-2 h-4 w-4" /> Print Badge
            </Button>
            <Button variant="outline" onClick={() => { setResult(null); reset(); }}>
              Register Another
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Delegate Details</CardTitle>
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
            <Input id="organisation" placeholder="Company or institution" {...register("organisation")} />
            {errors.organisation && <p className="text-xs text-destructive">{errors.organisation.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" type="tel" {...register("phone")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="position">Position</Label>
              <Input id="position" {...register("position")} />
            </div>
          </div>
          {errors.root && (
            <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">{errors.root.message}</div>
          )}
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Registering…</> : "Register & Continue"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
