import type { Metadata } from "next";
import { RegisterForm } from "@/components/forms/register-form";
import { getEventSettings } from "@/lib/services/settings";
import { PublicNav } from "@/components/layout/public-nav";

export const metadata: Metadata = { title: "Register" };

export default async function RegisterPage() {
  const settings = await getEventSettings();

  return (
    <>
      <PublicNav eventName={settings.eventName} />
      <main className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/10 flex items-center justify-center px-4 pt-24 pb-12">
      <div className="w-full max-w-lg">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold">{settings.eventName}</h1>
          {settings.venue && (
            <p className="mt-1 text-muted-foreground">{settings.venue}</p>
          )}
          <p className="mt-3 text-sm text-muted-foreground">
            Fill in your details below to register for the event.
          </p>
        </div>

        {settings.registrationOpen ? (
          <RegisterForm eventName={settings.eventName} />
        ) : (
          <div className="rounded-xl border border-border bg-card p-8 text-center">
            <h2 className="text-lg font-semibold">Registration is closed</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Registration for this event is currently closed. Please contact the organiser for more information.
            </p>
          </div>
        )}
      </div>
    </main>
    </>
  );
}
