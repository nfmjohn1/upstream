"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Plus, Users, Search } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Tabs } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { GuestForm } from "./guest-form";
import type { GuestListItem } from "@/lib/queries/guests";

const TABS = [
  { id: "all", label: "All Guests" },
  { id: "vip", label: "VIP" },
  { id: "returning", label: "Returning" },
  { id: "new", label: "New" },
];

function formatLastVisit(dateStr: string | null): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

interface GuestsShellProps {
  guests: GuestListItem[];
}

export function GuestsShell({ guests }: GuestsShellProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  const filtered = useMemo(() => {
    let list = guests;

    // Tab filter
    switch (activeTab) {
      case "vip":
        list = list.filter((g) => g.tags.includes("VIP"));
        break;
      case "returning":
        list = list.filter((g) => g.trip_count > 1);
        break;
      case "new":
        list = list.filter((g) => g.trip_count <= 1);
        break;
    }

    // Search filter
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (g) =>
          g.name.toLowerCase().includes(q) ||
          (g.email && g.email.toLowerCase().includes(q)) ||
          (g.phone && g.phone.includes(q)),
      );
    }

    return list;
  }, [guests, activeTab, search]);

  const vipCount = guests.filter((g) => g.tags.includes("VIP")).length;
  const returningCount = guests.filter((g) => g.trip_count > 1).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Guest Directory"
        subtitle={`${vipCount} VIP, ${returningCount} returning of ${guests.length} total`}
        actions={
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" strokeWidth={1.5} />
            Add Guest
          </Button>
        }
      />

      {guests.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No guests yet"
          description="Add your first guest to start building your guest directory."
          actionLabel="Add Guest"
          onAction={() => setShowForm(true)}
        />
      ) : (
        <>
          {/* Search & Tabs */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <Tabs
              tabs={TABS}
              activeTab={activeTab}
              onChange={setActiveTab}
            />
            <div className="relative w-full sm:w-72">
              <Search
                className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-river-rock"
                strokeWidth={1.5}
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, phone..."
                className="font-body w-full rounded-[2px] border border-river-rock/20 bg-linen py-2 pl-10 pr-4 text-sm text-text-primary placeholder:text-river-rock transition-colors focus:border-aged-gold focus:outline-none"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <p className="py-12 text-center text-sm text-text-secondary">
              No guests match your search
            </p>
          ) : (
            <div className="rounded-[2px] border border-river-rock/20 bg-linen">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Guest</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead align="center">Trips</TableHead>
                    <TableHead>Last Visit</TableHead>
                    <TableHead>Dietary</TableHead>
                    <TableHead>Tags</TableHead>
                    <TableHead align="right">Lifetime Value</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((guest) => (
                    <TableRow
                      key={guest.id}
                      clickable
                      onClick={() => router.push(`/guests/${guest.id}`)}
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar name={guest.name} size="sm" />
                          <span className="font-medium">{guest.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="text-sm">
                            {guest.email ?? "—"}
                          </p>
                          {guest.phone && (
                            <p className="font-mono-upstream text-xs text-text-secondary">
                              {guest.phone}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell align="center" mono>
                        {guest.trip_count}
                      </TableCell>
                      <TableCell>
                        <span className="font-mono-upstream text-sm">
                          {formatLastVisit(guest.last_visit)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-text-secondary">
                          {guest.dietary || "None"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {guest.tags.map((tag) => (
                            <Badge
                              key={tag}
                              variant={tag === "VIP" ? "gold" : "default"}
                            >
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell align="right" mono>
                        {guest.lifetime_value > 0
                          ? `$${guest.lifetime_value.toLocaleString()}`
                          : "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </>
      )}

      <GuestForm open={showForm} onClose={() => setShowForm(false)} />
    </div>
  );
}
