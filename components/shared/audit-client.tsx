"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { prettyAction, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

interface AuditLog {
  id: string;
  action: string;
  actorLabel: string | null;
  entity: string | null;
  createdAt: string;
}

const ACTION_COLORS: Record<string, "default" | "success" | "destructive" | "secondary" | "outline"> = {
  "participant.registered": "success",
  "participant.walk_in_registered": "success",
  "participant.checked_in": "success",
  "participant.deleted": "destructive",
  "staff.disabled": "destructive",
  "badge.printed": "secondary",
};

export function AuditClient() {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery<{ rows: AuditLog[]; total: number; limit: number }>({
    queryKey: ["audit", page],
    queryFn: () => fetch(`/api/audit?page=${page}&limit=50`).then((r) => r.json()),
  });

  const totalPages = data ? Math.ceil(data.total / data.limit) : 1;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Audit Log</h1>
        <p className="text-sm text-muted-foreground">{data?.total ?? 0} total events</p>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="divide-y">
            {isLoading ? (
              Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="flex items-start justify-between gap-4 px-6 py-4">
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                  <Skeleton className="h-4 w-24" />
                </div>
              ))
            ) : data?.rows.length === 0 ? (
              <p className="px-6 py-12 text-center text-sm text-muted-foreground">No audit events yet.</p>
            ) : (
              data?.rows.map((log) => (
                <div key={log.id} className="flex items-start justify-between gap-4 px-6 py-4 hover:bg-muted/30">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant={ACTION_COLORS[log.action] ?? "outline"} className="text-xs">
                        {log.action}
                      </Badge>
                      <span className="text-sm font-medium">{prettyAction(log.action)}</span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {log.actorLabel ?? "System"}
                      {log.entity && ` · ${log.entity}`}
                      {" · "}
                      {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">{formatDate(log.createdAt)}</span>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Page {page} of {totalPages}</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        </div>
      )}
    </div>
  );
}
