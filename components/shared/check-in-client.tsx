"use client";

import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search, CheckCircle2, Clock, Printer, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface Participant {
  id: string;
  registrationNumber: string;
  fullName: string;
  organisation: string;
  email: string;
  checkedInAt: string | null;
}

function useDebounced<T>(value: T, ms: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return debounced;
}

export function CheckInClient() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const qc = useQueryClient();
  const debounced = useDebounced(query, 200);

  const { data, isLoading } = useQuery<{ rows: Participant[] }>({
    queryKey: ["checkin-search", debounced],
    enabled: debounced.trim().length > 0,
    queryFn: () =>
      fetch(`/api/check-in?search=${encodeURIComponent(debounced)}`).then((r) => r.json()),
  });

  const handleCheckIn = async (p: Participant, printAfter: boolean) => {
    if (!p.checkedInAt) {
      const res = await fetch(`/api/participants/${p.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "check-in" }),
      });
      if (!res.ok) {
        toast.error("Check-in failed");
        return;
      }
      toast.success(`${p.fullName} checked in`);
      qc.invalidateQueries({ queryKey: ["checkin-search"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    }
    if (printAfter) window.open(`/badge/${p.id}?auto=1`, "_blank");
  };

  const rows = data?.rows ?? [];

  return (
    <div className="space-y-8">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Reception Mode</p>
        <h1 className="mt-2 text-4xl font-bold">Check In a Delegate</h1>
        <p className="mt-1 text-muted-foreground">Search by name, organisation, email, or registration number.</p>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search…"
          className="h-14 pl-12 text-lg rounded-xl border-2"
        />
      </div>

      <div className="space-y-3">
        {query.trim() === "" ? (
          <p className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">
            Start typing to find a delegate.
          </p>
        ) : isLoading ? (
          Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)
        ) : rows.length === 0 ? (
          <p className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">
            No matches found. Ask the delegate to check the spelling of their name or email.
          </p>
        ) : (
          rows.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.04, 0.2) }}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-4 shadow-sm"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-lg font-semibold">{p.fullName}</span>
                  {p.checkedInAt ? (
                    <Badge variant="success"><CheckCircle2 className="mr-1 h-3 w-3" /> Checked in</Badge>
                  ) : (
                    <Badge variant="outline"><Clock className="mr-1 h-3 w-3" /> Pending</Badge>
                  )}
                </div>
                <p className="mt-0.5 truncate text-sm text-muted-foreground">
                  {p.organisation} · <span className="font-mono">{p.registrationNumber}</span>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="ghost" size="sm" asChild>
                  <Link href={`/participants/${p.id}`}>Open <ArrowRight className="ml-1 h-4 w-4" /></Link>
                </Button>
                {!p.checkedInAt && (
                  <Button variant="success" size="sm" onClick={() => handleCheckIn(p, false)}>
                    <CheckCircle2 className="mr-2 h-4 w-4" /> Check In
                  </Button>
                )}
                <Button size="sm" onClick={() => handleCheckIn(p, true)}>
                  <Printer className="mr-2 h-4 w-4" />
                  {p.checkedInAt ? "Print Badge" : "Check In & Print"}
                </Button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
