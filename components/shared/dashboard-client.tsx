"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Users, CheckCircle2, Clock, UserPlus, TrendingUp } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { prettyAction } from "@/lib/utils";

interface Stats {
  total: number;
  checkedIn: number;
  pending: number;
  walkIns: number;
  today: number;
}

interface ActivityItem {
  id: string;
  action: string;
  actorLabel: string | null;
  createdAt: string;
}

export function DashboardClient() {
  const { data, isLoading } = useQuery<{ stats: Stats; activity: ActivityItem[] }>({
    queryKey: ["dashboard"],
    queryFn: () => fetch("/api/dashboard").then((r) => r.json()),
    refetchInterval: 30_000,
  });

  const cards = [
    { label: "Total Participants", value: data?.stats.total, icon: Users, tone: "bg-primary/10 text-primary" },
    { label: "Checked In", value: data?.stats.checkedIn, icon: CheckCircle2, tone: "bg-success/15 text-success" },
    { label: "Pending Check-in", value: data?.stats.pending, icon: Clock, tone: "bg-muted text-muted-foreground" },
    { label: "Walk-ins", value: data?.stats.walkIns, icon: UserPlus, tone: "bg-secondary text-secondary-foreground" },
    { label: "Registered Today", value: data?.stats.today, icon: TrendingUp, tone: "bg-primary/10 text-primary" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Overview</p>
        <h1 className="mt-1 text-3xl font-bold">Live Event Dashboard</h1>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {cards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-xl border bg-card p-5 shadow-sm"
            >
              <div className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${card.tone}`}>
                <Icon className="h-4 w-4" />
              </div>
              <p className="mt-4 text-xs font-medium uppercase tracking-wide text-muted-foreground">{card.label}</p>
              {isLoading ? (
                <Skeleton className="mt-2 h-8 w-16" />
              ) : (
                <p className="mt-1 text-3xl font-bold tabular-nums">{card.value ?? 0}</p>
              )}
            </motion.div>
          );
        })}
      </div>

      <div className="rounded-xl border bg-card">
        <div className="border-b px-6 py-4">
          <p className="font-semibold">Recent Activity</p>
          <p className="text-xs text-muted-foreground">Latest actions across the event</p>
        </div>
        <div className="divide-y">
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="p-4 space-y-2">
                <Skeleton className="h-4 w-64" />
                <Skeleton className="h-3 w-32" />
              </div>
            ))
          ) : data?.activity && data.activity.length > 0 ? (
            data.activity.map((a) => (
              <div key={a.id} className="flex items-start justify-between gap-4 px-6 py-4">
                <div>
                  <p className="text-sm font-medium">{prettyAction(a.action)}</p>
                  <p className="text-xs text-muted-foreground">
                    {a.actorLabel ?? "System"} · {formatDistanceToNow(new Date(a.createdAt), { addSuffix: true })}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p className="p-10 text-center text-sm text-muted-foreground">No activity yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
