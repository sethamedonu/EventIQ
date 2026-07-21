import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getAllParticipantsForExport } from "@/lib/services/participant";
import { formatDate } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = req.nextUrl;
  const format = searchParams.get("format") ?? "csv";

  const participants = await getAllParticipantsForExport();

  if (format === "csv") {
    const headers = [
      "Registration Number",
      "Full Name",
      "Email",
      "Organisation",
      "Phone",
      "Position",
      "Type",
      "Checked In",
      "Check-in Time",
      "Badge Prints",
      "Registered At",
    ];

    const rows = participants.map((p) => [
      p.registrationNumber,
      p.fullName,
      p.email,
      p.organisation,
      p.phone ?? "",
      p.position ?? "",
      p.registrationType,
      p.checkedInAt ? "Yes" : "No",
      p.checkedInAt ? formatDate(p.checkedInAt) : "",
      p.badgePrintCount,
      formatDate(p.createdAt),
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="participants-${Date.now()}.csv"`,
      },
    });
  }

  return NextResponse.json(participants);
}
