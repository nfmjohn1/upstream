"use client";

import { useState } from "react";
import { Plus, MapPin } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { WaterCard } from "./water-card";
import { WaterForm } from "./water-form";
import type { WaterWithUsage } from "@/lib/queries/waters";

interface WatersShellProps {
  waters: WaterWithUsage[];
}

export function WatersShell({ waters }: WatersShellProps) {
  const [showForm, setShowForm] = useState(false);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Waters & Destinations"
        subtitle={`${waters.length} water${waters.length !== 1 ? "s" : ""} on file`}
        actions={
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" strokeWidth={1.5} />
            Add Water
          </Button>
        }
      />

      {waters.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="No waters yet"
          description="Add your first water or fishing destination to start tracking capacity and guide assignments."
          actionLabel="Add Water"
          onAction={() => setShowForm(true)}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {waters.map((water) => (
            <WaterCard key={water.id} water={water} />
          ))}
        </div>
      )}

      <WaterForm open={showForm} onClose={() => setShowForm(false)} />
    </div>
  );
}
