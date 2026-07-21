import type { Metadata } from "next";
import { AuthForm } from "@/components/forms/auth-form";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PublicNav } from "@/components/layout/public-nav";

export const metadata: Metadata = { title: "Sign In" };

export default async function AuthPage() {
  const session = await auth();
  if (session) redirect("/dashboard");

  return (
    <>
      <PublicNav />
      <main className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/10 flex items-center justify-center px-4 pt-24">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <h1 className="text-2xl font-bold">EventIQ</h1>
            <p className="mt-1 text-sm text-muted-foreground">Staff access only</p>
          </div>
          <AuthForm />
        </div>
      </main>
    </>
  );
}
