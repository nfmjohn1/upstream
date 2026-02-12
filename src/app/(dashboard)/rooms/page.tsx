import {
  BedDouble,
  Plus,
  Wrench,
  Sparkles,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";

type RoomStatus = "available" | "occupied" | "maintenance" | "cleaning";

const rooms = [
  { id: "1", name: "Salmonfly Cabin", type: "Cabin", capacity: 4, rate: 450, status: "occupied" as RoomStatus, guest: "Robert Traver", checkout: "Feb 14" },
  { id: "2", name: "Elk Suite", type: "Suite", capacity: 4, rate: 550, status: "available" as RoomStatus, guest: null, checkout: null },
  { id: "3", name: "Cutthroat Room", type: "Double", capacity: 2, rate: 325, status: "occupied" as RoomStatus, guest: "Norman Maclean", checkout: "Feb 15" },
  { id: "4", name: "Blue Wing Cabin", type: "Cabin", capacity: 3, rate: 400, status: "cleaning" as RoomStatus, guest: null, checkout: null },
  { id: "5", name: "Trico Room", type: "Single", capacity: 1, rate: 225, status: "occupied" as RoomStatus, guest: "Joan Wulff", checkout: "Feb 12" },
  { id: "6", name: "Stonefly Lodge", type: "Cabin", capacity: 6, rate: 650, status: "available" as RoomStatus, guest: null, checkout: null },
  { id: "7", name: "PMD Room", type: "Double", capacity: 2, rate: 325, status: "maintenance" as RoomStatus, guest: null, checkout: null },
  { id: "8", name: "Hopper Cabin", type: "Cabin", capacity: 4, rate: 475, status: "occupied" as RoomStatus, guest: "Tom McGuane", checkout: "Feb 16" },
];

const statusConfig: Record<RoomStatus, { label: string; variant: "success" | "warning" | "danger" | "info"; icon: typeof BedDouble }> = {
  available: { label: "Available", variant: "success", icon: BedDouble },
  occupied: { label: "Occupied", variant: "info", icon: BedDouble },
  maintenance: { label: "Maintenance", variant: "danger", icon: Wrench },
  cleaning: { label: "Cleaning", variant: "warning", icon: Sparkles },
};

export default function RoomsPage() {
  const occupiedCount = rooms.filter((r) => r.status === "occupied").length;
  const availableCount = rooms.filter((r) => r.status === "available").length;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Rooms & Cabins"
        subtitle={`${occupiedCount} occupied, ${availableCount} available of ${rooms.length} total`}
        actions={
          <Button>
            <Plus className="mr-2 h-4 w-4" strokeWidth={1.5} />
            Add Room
          </Button>
        }
      />

      {/* Room Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {rooms.map((room) => {
          const config = statusConfig[room.status];
          return (
            <div
              key={room.id}
              className={cn(
                "group cursor-pointer rounded-[2px] border bg-linen p-5 transition-all duration-200",
                room.status === "occupied"
                  ? "border-info/30"
                  : room.status === "available"
                    ? "border-success/30"
                    : "border-river-rock/20",
                "hover:border-aged-gold/50",
              )}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-display text-base font-semibold text-text-primary">
                    {room.name}
                  </h3>
                  <p className="small-caps mt-0.5 text-xs text-text-secondary">
                    {room.type} &middot; Sleeps {room.capacity}
                  </p>
                </div>
                <Badge variant={config.variant}>{config.label}</Badge>
              </div>

              <div className="mt-4 border-t border-river-rock/10 pt-4">
                <div className="flex items-baseline justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Nightly Rate
                  </span>
                  <span className="font-mono-upstream text-lg font-semibold text-text-primary">
                    ${room.rate}
                  </span>
                </div>
              </div>

              {room.guest && (
                <div className="mt-3 rounded-[2px] bg-parchment p-3">
                  <p className="text-sm font-medium text-text-primary">
                    {room.guest}
                  </p>
                  <p className="font-mono-upstream text-xs text-text-secondary">
                    Checkout: {room.checkout}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
