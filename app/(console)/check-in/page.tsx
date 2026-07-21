import type { Metadata } from "next";
import { CheckInClient } from "@/components/shared/check-in-client";

export const metadata: Metadata = { title: "Check-in" };

export default function CheckInPage() {
  return (
    <div className="mx-auto max-w-4xl">
      <CheckInClient />
    </div>
  );
}
