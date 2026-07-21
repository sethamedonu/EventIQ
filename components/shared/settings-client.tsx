"use client";

import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const settingsSchema = z.object({
  eventName: z.string().min(1),
  venue: z.string().optional(),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  registrationOpen: z.boolean(),
  showQr: z.boolean(),
  showRegistrationNumber: z.boolean(),
  badgeFontSize: z.coerce.number().int().min(8).max(32),
});

const tokenSchema = z.object({
  token: z.string().min(8).max(64),
  maxUses: z.coerce.number().int().min(1).max(100),
});

type SettingsInput = z.infer<typeof settingsSchema>;
type TokenInput = z.infer<typeof tokenSchema>;

export function SettingsClient() {
  const qc = useQueryClient();

  const { data, isLoading } = useQuery<{ settings: SettingsInput & { id: number }; signupToken: { token: string | null; maxUses: number } | null }>({
    queryKey: ["settings"],
    queryFn: () => fetch("/api/settings").then((r) => r.json()),
  });

  const { register, handleSubmit, reset, control, formState: { isSubmitting, isDirty } } = useForm<SettingsInput>({
    resolver: zodResolver(settingsSchema),
  });

  const { register: regToken, handleSubmit: handleTokenSubmit, reset: resetToken, formState: { isSubmitting: tokenSubmitting } } = useForm<TokenInput>({
    resolver: zodResolver(tokenSchema),
    defaultValues: { maxUses: 1 },
  });

  useEffect(() => {
    if (data?.settings) reset(data.settings);
    if (data?.signupToken) resetToken({ token: data.signupToken.token ?? "", maxUses: data.signupToken.maxUses });
  }, [data, reset, resetToken]);

  const onSave = async (values: SettingsInput) => {
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!res.ok) { toast.error("Failed to save settings"); return; }
    toast.success("Settings saved");
    qc.invalidateQueries({ queryKey: ["settings"] });
  };

  const onSaveToken = async (values: TokenInput) => {
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update-signup-token", ...values }),
    });
    if (!res.ok) { toast.error("Failed to update token"); return; }
    toast.success("Signup token updated");
    qc.invalidateQueries({ queryKey: ["settings"] });
  };

  if (isLoading) return <div className="text-muted-foreground">Loading settings…</div>;

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle>Event Settings</CardTitle>
          <CardDescription>Configure your event details and badge appearance.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSave)} className="space-y-4">
            <div className="space-y-2">
              <Label>Event Name</Label>
              <Input {...register("eventName")} />
            </div>
            <div className="space-y-2">
              <Label>Venue</Label>
              <Input {...register("venue")} placeholder="e.g. Grand Ballroom, City Hotel" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              {(["primaryColor", "accentColor"] as const).map((name) => (
                <div key={name} className="space-y-2">
                  <Label>{name === "primaryColor" ? "Primary Color" : "Accent Color"}</Label>
                  <Controller
                    control={control}
                    name={name}
                    render={({ field }) => (
                      <div className="flex gap-2">
                        <Input
                          type="color"
                          className="h-10 w-14 p-1 cursor-pointer"
                          value={field.value}
                          onChange={(e) => field.onChange(e.target.value)}
                        />
                        <Input
                          className="font-mono"
                          value={field.value}
                          onChange={(e) => field.onChange(e.target.value)}
                        />
                      </div>
                    )}
                  />
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <Label>Badge Font Size (px)</Label>
              <Input type="number" min={8} max={32} {...register("badgeFontSize")} className="w-24" />
            </div>
            <div className="space-y-3">
              {[
                { name: "registrationOpen" as const, label: "Registration Open" },
                { name: "showQr" as const, label: "Show QR Code on Badge" },
                { name: "showRegistrationNumber" as const, label: "Show Registration Number on Badge" },
              ].map(({ name, label }) => (
                <label key={name} className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" className="h-4 w-4 rounded border-input" {...register(name)} />
                  <span className="text-sm font-medium">{label}</span>
                </label>
              ))}
            </div>
            <Button type="submit" disabled={isSubmitting || !isDirty}>
              {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving…</> : <><Save className="mr-2 h-4 w-4" /> Save Settings</>}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Staff Signup Token</CardTitle>
          <CardDescription>
            New staff members need this token to create an account. Set a secure alphanumeric token and share it privately.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleTokenSubmit(onSaveToken)} className="space-y-4">
            <div className="space-y-2">
              <Label>Token</Label>
              <Input {...regToken("token")} placeholder="e.g. Summit2025-XK9" className="font-mono" />
              <p className="text-xs text-muted-foreground">Min. 8 characters, alphanumeric with hyphens/underscores. Token expires after 7 days.</p>
            </div>
            <div className="space-y-2">
              <Label>Max Uses</Label>
              <Input type="number" min={1} max={100} {...regToken("maxUses")} className="w-24" />
            </div>
            <Button type="submit" disabled={tokenSubmitting}>
              {tokenSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving…</> : <><Save className="mr-2 h-4 w-4" /> Update Token</>}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
