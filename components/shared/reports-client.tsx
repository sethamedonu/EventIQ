"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface Participant {
  id: string;
  registrationNumber: string;
  fullName: string;
  email: string;
  organisation: string;
  registrationType: string;
  checkedInAt: string | null;
  badgePrintCount: number;
  createdAt: string;
}

export function ReportsClient() {
  const [pdfLoading, setPdfLoading] = useState(false);

  const { data, isLoading } = useQuery<Participant[]>({
    queryKey: ["reports-data"],
    queryFn: () => fetch("/api/reports?format=json").then((r) => r.json()),
  });

  const total = data?.length ?? 0;
  const checkedIn = data?.filter((p) => p.checkedInAt).length ?? 0;
  const walkIns = data?.filter((p) => p.registrationType === "walk_in").length ?? 0;

  const handlePdfExport = async () => {
    if (!data) return;
    setPdfLoading(true);
    try {
      const { default: jsPDF } = await import("jspdf");
      const { default: autoTable } = await import("jspdf-autotable");
      const doc = new jsPDF({ orientation: "landscape" });
      doc.setFontSize(16);
      doc.text("Participant Report", 14, 15);
      doc.setFontSize(10);
      doc.text(`Generated: ${new Date().toLocaleString()} · Total: ${total} · Checked in: ${checkedIn}`, 14, 22);
      autoTable(doc, {
        startY: 28,
        head: [["Reg. No.", "Full Name", "Organisation", "Email", "Type", "Checked In", "Registered"]],
        body: data.map((p) => [
          p.registrationNumber,
          p.fullName,
          p.organisation,
          p.email,
          p.registrationType === "walk_in" ? "Walk-in" : "Online",
          p.checkedInAt ? "Yes" : "No",
          formatDate(p.createdAt),
        ]),
        styles: { fontSize: 8 },
        headStyles: { fillColor: [37, 99, 235] },
      });
      doc.save(`participants-${Date.now()}.pdf`);
    } catch {
      toast.error("PDF export failed");
    } finally {
      setPdfLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Reports</h1>
        <p className="text-sm text-muted-foreground">Export participant data for your records.</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Registered", value: total },
          { label: "Checked In", value: checkedIn },
          { label: "Walk-ins", value: walkIns },
        ].map(({ label, value }) => (
          <Card key={label}>
            <CardContent className="pt-6">
              {isLoading ? <Skeleton className="h-8 w-16" /> : <p className="text-3xl font-bold tabular-nums">{value}</p>}
              <p className="text-xs text-muted-foreground mt-1">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Export Data</CardTitle>
          <CardDescription>Download all participant data. Exports are generated server-side.</CardDescription>
        </CardHeader>
        <CardContent className="flex gap-3">
          <Button variant="outline" asChild>
            <a href="/api/reports?format=csv" download>
              <Download className="mr-2 h-4 w-4" /> Export CSV
            </a>
          </Button>
          <Button variant="outline" onClick={handlePdfExport} disabled={pdfLoading || isLoading}>
            {pdfLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating…</> : <><FileText className="mr-2 h-4 w-4" /> Export PDF</>}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Preview</CardTitle>
          <CardDescription>First 20 participants</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  {["Reg. No.", "Name", "Organisation", "Type", "Status"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left font-medium text-muted-foreground">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>{Array.from({ length: 5 }).map((_, j) => <td key={j} className="px-4 py-3"><Skeleton className="h-4 w-full" /></td>)}</tr>
                  ))
                ) : data?.slice(0, 20).map((p) => (
                  <tr key={p.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-mono text-xs">{p.registrationNumber}</td>
                    <td className="px-4 py-3 font-medium">{p.fullName}</td>
                    <td className="px-4 py-3 text-muted-foreground">{p.organisation}</td>
                    <td className="px-4 py-3"><Badge variant={p.registrationType === "walk_in" ? "secondary" : "outline"}>{p.registrationType === "walk_in" ? "Walk-in" : "Online"}</Badge></td>
                    <td className="px-4 py-3">{p.checkedInAt ? <Badge variant="success">Checked In</Badge> : <Badge variant="outline">Pending</Badge>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
