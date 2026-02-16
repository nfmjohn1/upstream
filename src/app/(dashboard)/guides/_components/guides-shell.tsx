"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Calendar, UserCircle } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Tabs } from "@/components/ui/tabs";
import { EmptyState } from "@/components/ui/empty-state";
import { GuideCard } from "./guide-card";
import { GuideForm } from "./guide-form";
import type { GuideListItem } from "@/lib/queries/guides";

const STATUS_TABS = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "on_trip", label: "On Trip" },
  { id: "available", label: "Available" },
  { id: "off", label: "Day Off" },
];

interface GuidesShellProps {
  guides: GuideListItem[];
}

export function GuidesShell({ guides }: GuidesShellProps) {
  const [activeTab, setActiveTab] = useState("all");
  const [showForm, setShowForm] = useState(false);

  const filteredGuides = guides.filter((g) => {
    if (activeTab === "all") return true;
    if (activeTab === "active") return g.active;
    return g.today_status === activeTab;
  });

  const activeCount = guides.filter((g) => g.active).length;
  const onTripCount = guides.filter((g) => g.today_status === "on_trip").length;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Guides"
        subtitle={`${onTripCount} on trip, ${activeCount} active of ${guides.length} total`}
        actions={
          <div className="flex gap-3">
            <Link href="/guides/schedule">
              <Button variant="outline">
                <Calendar className="mr-2 h-4 w-4" strokeWidth={1.5} />
                Schedule Grid
              </Button>
            </Link>
            <Button onClick={() => setShowForm(true)}>
              <Plus className="mr-2 h-4 w-4" strokeWidth={1.5} />
              Add Guide
            </Button>
          </div>
        }
      />

      {guides.length === 0 ? (
        <EmptyState
          icon={UserCircle}
          title="No guides yet"
          description="Add your first guide to start managing your guide roster and scheduling."
          actionLabel="Add Guide"
          onAction={() => setShowForm(true)}
        />
      ) : (
        <>
          <Tabs
            tabs={STATUS_TABS}
            activeTab={activeTab}
            onChange={setActiveTab}
          />

          {filteredGuides.length === 0 ? (
            <p className="py-12 text-center text-sm text-text-secondary">
              No guides matching &ldquo;{activeTab}&rdquo;
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filteredGuides.map((guide) => (
                <GuideCard key={guide.id} guide={guide} />
              ))}
            </div>
          )}
        </>
      )}

      <GuideForm open={showForm} onClose={() => setShowForm(false)} />
    </div>
  );
}
