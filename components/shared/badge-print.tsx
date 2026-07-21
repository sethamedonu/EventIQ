"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { useReactToPrint } from "react-to-print";
import { QRCodeSVG } from "qrcode.react";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Participant, EventSettings } from "@/drizzle/schema";

interface BadgePrintProps {
  participant: Participant;
  settings: EventSettings;
}

export function BadgePrint({ participant, settings }: BadgePrintProps) {
  const searchParams = useSearchParams();
  const auto = searchParams.get("auto") === "1";
  const badgeRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({ contentRef: badgeRef });

  useEffect(() => {
    if (auto) {
      const id = setTimeout(() => handlePrint(), 500);
      return () => clearTimeout(id);
    }
  }, [auto, handlePrint]);

  return (
    <div className="min-h-screen bg-muted flex flex-col items-center justify-center gap-6 p-8">
      <Button onClick={() => handlePrint()} className="print:hidden">
        <Printer className="mr-2 h-4 w-4" /> Print Badge
      </Button>

      <div
        ref={badgeRef}
        className="bg-white rounded-2xl shadow-lg overflow-hidden"
        style={{
          width: "3.5in",
          minHeight: "5in",
          fontFamily: "sans-serif",
          fontSize: `${settings.badgeFontSize}px`,
        }}
      >
        {/* Header */}
        <div
          className="px-6 py-5 text-white text-center"
          style={{ backgroundColor: settings.primaryColor }}
        >
          {settings.logoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={settings.logoUrl} alt="Logo" className="h-10 mx-auto mb-3 object-contain" />
          )}
          <p className="text-xs font-semibold uppercase tracking-widest opacity-80">{settings.eventName}</p>
          {settings.venue && <p className="text-xs opacity-70 mt-0.5">{settings.venue}</p>}
        </div>

        {/* Body */}
        <div className="px-6 py-6 flex flex-col items-center gap-4 text-center">
          <div>
            <p className="text-2xl font-bold leading-tight" style={{ color: settings.primaryColor }}>
              {participant.fullName}
            </p>
            {participant.position && (
              <p className="text-sm text-gray-500 mt-1">{participant.position}</p>
            )}
            <p className="text-sm font-medium text-gray-700 mt-1">{participant.organisation}</p>
          </div>

          {settings.showQr && (
            <QRCodeSVG
              value={`${process.env.NEXT_PUBLIC_APP_URL}/check-in?q=${encodeURIComponent(participant.registrationNumber)}`}
              size={100}
              fgColor={settings.primaryColor}
            />
          )}

          {settings.showRegistrationNumber && (
            <div
              className="rounded-lg px-4 py-2 text-white text-xs font-mono font-bold tracking-widest"
              style={{ backgroundColor: settings.accentColor !== "#ffffff" ? settings.accentColor : settings.primaryColor }}
            >
              {participant.registrationNumber}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
