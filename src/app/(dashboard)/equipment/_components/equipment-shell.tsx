"use client";

import { useState } from "react";
import { Plus, Anchor } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Tabs } from "@/components/ui/tabs";
import { EmptyState } from "@/components/ui/empty-state";
import { EquipmentCard } from "./equipment-card";
import { EquipmentForm } from "./equipment-form";
import type { EquipmentWithUsage } from "@/lib/queries/equipment";

const TABS = [
  { id: "all", label: "All" },
  { id: "boat", label: "Boats" },
  { id: "rod", label: "Rods" },
  { id: "waders", label: "Waders" },
  { id: "reel", label: "Reels" },
  { id: "other", label: "Other" },
];

interface EquipmentShellProps {
  equipment: EquipmentWithUsage[];
}

export function EquipmentShell({ equipment }: EquipmentShellProps) {
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState("all");

  const filtered =
    activeTab === "all"
      ? equipment
      : equipment.filter((e) => e.type === activeTab);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Equipment"
        subtitle={`${equipment.length} item${equipment.length !== 1 ? "s" : ""} in inventory`}
        actions={
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" strokeWidth={1.5} />
            Add Equipment
          </Button>
        }
      />

      {equipment.length === 0 ? (
        <EmptyState
          icon={Anchor}
          title="No equipment yet"
          description="Add your first boat, rod, or other equipment to start tracking inventory and assignments."
          actionLabel="Add Equipment"
          onAction={() => setShowForm(true)}
        />
      ) : (
        <>
          <Tabs tabs={TABS} activeTab={activeTab} onChange={setActiveTab} />

          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-text-secondary">
              No {activeTab} equipment found.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((item) => (
                <EquipmentCard key={item.id} equipment={item} />
              ))}
            </div>
          )}
        </>
      )}

      <EquipmentForm open={showForm} onClose={() => setShowForm(false)} />
    </div>
  );
}
