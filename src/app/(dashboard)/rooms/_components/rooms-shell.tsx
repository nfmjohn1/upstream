"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Tabs } from "@/components/ui/tabs";
import { EmptyState } from "@/components/ui/empty-state";
import { BedDouble } from "lucide-react";
import { RoomCard } from "./room-card";
import { RoomForm } from "./room-form";
import type { RoomWithOccupant } from "@/lib/queries/rooms";
import type { RoomStatus } from "@/types/database";

const STATUS_TABS = [
  { id: "all", label: "All" },
  { id: "available", label: "Available" },
  { id: "occupied", label: "Occupied" },
  { id: "maintenance", label: "Maintenance" },
  { id: "cleaning", label: "Cleaning" },
];

interface RoomsShellProps {
  rooms: RoomWithOccupant[];
}

export function RoomsShell({ rooms }: RoomsShellProps) {
  const [activeTab, setActiveTab] = useState("all");
  const [showForm, setShowForm] = useState(false);

  const filteredRooms =
    activeTab === "all"
      ? rooms
      : rooms.filter((r) => r.status === (activeTab as RoomStatus));

  const occupiedCount = rooms.filter((r) => r.status === "occupied").length;
  const availableCount = rooms.filter((r) => r.status === "available").length;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Rooms & Cabins"
        subtitle={`${occupiedCount} occupied, ${availableCount} available of ${rooms.length} total`}
        actions={
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" strokeWidth={1.5} />
            Add Room
          </Button>
        }
      />

      {rooms.length === 0 ? (
        <EmptyState
          icon={BedDouble}
          title="No rooms yet"
          description="Add your first room or cabin to get started with managing your lodge accommodations."
          actionLabel="Add Room"
          onAction={() => setShowForm(true)}
        />
      ) : (
        <>
          <Tabs
            tabs={STATUS_TABS}
            activeTab={activeTab}
            onChange={setActiveTab}
          />

          {filteredRooms.length === 0 ? (
            <p className="py-12 text-center text-sm text-text-secondary">
              No rooms with status &ldquo;{activeTab}&rdquo;
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredRooms.map((room) => (
                <RoomCard key={room.id} room={room} />
              ))}
            </div>
          )}
        </>
      )}

      <RoomForm open={showForm} onClose={() => setShowForm(false)} />
    </div>
  );
}
