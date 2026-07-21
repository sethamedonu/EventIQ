"use client";

import { useState, useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search, UserPlus, Download, CheckCircle2, Clock, Trash2, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { formatDate, prettyRole } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

interface Participant {
  id: string;
  registrationNumber: string;
  fullName: string;
  email: string;
  organisation: string;
  registrationType: string;
  checkedInAt: string | null;
  createdAt: string;
}

interface ParticipantsClientProps {
  userRole: string;
}

export function ParticipantsClient({ userRole }: ParticipantsClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const qc = useQueryClient();

  const search = searchParams.get("search") ?? "";
  const page = Number(searchParams.get("page") ?? 1);

  const [searchInput, setSearchInput] = useState(search);

  const { data, isLoading } = useQuery<{ rows: Participant[]; total: number }>({
    queryKey: ["participants", search, page],
    queryFn: () => {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      params.set("page", String(page));
      params.set("limit", "50");
      return fetch(`/api/participants?${params}`).then((r) => r.json());
    },
  });

  const updateSearch = useCallback(
    (value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) params.set("search", value);
      else params.delete("search");
      params.delete("page");
      router.push(`${pathname}?${params}`);
    },
    [router, pathname, searchParams]
  );

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/participants/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Failed to delete participant");
      return;
    }
    toast.success("Participant deleted");
    qc.invalidateQueries({ queryKey: ["participants"] });
  };

  const canDelete = userRole === "admin" || userRole === "registration_officer";
  const totalPages = data ? Math.ceil(data.total / 50) : 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Participants</h1>
          <p className="text-sm text-muted-foreground">{data?.total ?? 0} total registered</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild>
            <a href="/api/reports?format=csv" download>
              <Download className="mr-2 h-4 w-4" /> Export CSV
            </a>
          </Button>
          {(userRole === "admin" || userRole === "registration_officer") && (
            <Button size="sm" asChild>
              <Link href="/walk-in"><UserPlus className="mr-2 h-4 w-4" /> Walk-in</Link>
            </Button>
          )}
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && updateSearch(searchInput)}
          placeholder="Search by name, email, organisation, or registration number…"
          className="pl-9"
        />
      </div>

      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Name</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Organisation</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Reg. No.</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Type</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Registered</th>
                <th className="px-4 py-3 text-right font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 7 }).map((_, j) => (
                      <td key={j} className="px-4 py-3"><Skeleton className="h-4 w-full" /></td>
                    ))}
                  </tr>
                ))
              ) : data?.rows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-muted-foreground">
                    No participants found.
                  </td>
                </tr>
              ) : (
                data?.rows.map((p, i) => (
                  <motion.tr
                    key={p.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.02 }}
                    className="hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <Link href={`/participants/${p.id}`} className="font-medium hover:text-primary hover:underline">
                        {p.fullName}
                      </Link>
                      <p className="text-xs text-muted-foreground">{p.email}</p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{p.organisation}</td>
                    <td className="px-4 py-3 font-mono text-xs">{p.registrationNumber}</td>
                    <td className="px-4 py-3">
                      <Badge variant={p.registrationType === "walk_in" ? "secondary" : "outline"}>
                        {p.registrationType === "walk_in" ? "Walk-in" : "Online"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {p.checkedInAt ? (
                        <Badge variant="success"><CheckCircle2 className="mr-1 h-3 w-3" /> Checked in</Badge>
                      ) : (
                        <Badge variant="outline"><Clock className="mr-1 h-3 w-3" /> Pending</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{formatDate(p.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/participants/${p.id}`}>View</Link>
                        </Button>
                        {canDelete && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete participant?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will soft-delete <strong>{p.fullName}</strong>. The record can be restored from the participant detail page.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  onClick={() => handleDelete(p.id)}
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t px-4 py-3">
            <p className="text-sm text-muted-foreground">Page {page} of {totalPages}</p>
            <div className="flex gap-2">
              <Button
                variant="outline" size="sm"
                disabled={page <= 1}
                onClick={() => {
                  const params = new URLSearchParams(searchParams.toString());
                  params.set("page", String(page - 1));
                  router.push(`${pathname}?${params}`);
                }}
              >Previous</Button>
              <Button
                variant="outline" size="sm"
                disabled={page >= totalPages}
                onClick={() => {
                  const params = new URLSearchParams(searchParams.toString());
                  params.set("page", String(page + 1));
                  router.push(`${pathname}?${params}`);
                }}
              >Next</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
