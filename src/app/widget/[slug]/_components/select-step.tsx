"use client";

import { useState } from "react";
import type { PricedRoom, PricedPackage } from "./widget-shell";

interface SelectStepProps {
  rooms: PricedRoom[];
  packages: PricedPackage[];
  checkIn: string;
  checkOut: string;
  onSelect: (room: PricedRoom | null, pkg: PricedPackage | null) => void;
  onBack: () => void;
  accent: string;
}

type SelectionType = "room" | "package";

const ROOM_TYPE_LABELS: Record<string, string> = {
  single: "Single",
  double: "Double",
  cabin: "Cabin",
  suite: "Suite",
};

export function SelectStep({
  rooms,
  packages,
  checkIn,
  checkOut,
  onSelect,
  onBack,
  accent,
}: SelectStepProps) {
  const [tab, setTab] = useState<SelectionType>(rooms.length > 0 ? "room" : "package");
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);

  const nightCount = Math.round(
    (new Date(checkOut + "T12:00:00").getTime() -
      new Date(checkIn + "T12:00:00").getTime()) /
      (1000 * 60 * 60 * 24),
  );

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId) ?? null;
  const selectedPackage = packages.find((p) => p.id === selectedPackageId) ?? null;

  const hasSelection = tab === "room" ? !!selectedRoom : !!selectedPackage;

  const handleContinue = () => {
    if (tab === "room" && selectedRoom) {
      onSelect(selectedRoom, null);
    } else if (tab === "package" && selectedPackage) {
      onSelect(null, selectedPackage);
    }
  };

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

  const noResults = rooms.length === 0 && packages.length === 0;

  if (noResults) {
    return (
      <div>
        <h2 className="font-display text-xl font-semibold text-text-primary">
          No Availability
        </h2>
        <p className="mt-2 font-body text-sm text-text-secondary">
          Unfortunately, there are no rooms or packages available for your
          selected dates ({checkIn} to {checkOut}). Please try different dates.
        </p>
        <div className="mt-8">
          <button
            onClick={onBack}
            className="small-caps font-display text-sm font-semibold text-text-secondary transition-colors hover:text-text-primary"
          >
            &larr; Change Dates
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="font-display text-xl font-semibold text-text-primary">
        Choose your accommodation
      </h2>
      <p className="mt-1 font-body text-sm text-text-secondary">
        {nightCount} night{nightCount !== 1 ? "s" : ""}: {checkIn} to {checkOut}
      </p>

      {/* Tabs — only show if both rooms and packages exist */}
      {rooms.length > 0 && packages.length > 0 && (
        <div className="mt-6 flex gap-0 border-b border-river-rock/20">
          {(["room", "package"] as const).map((t) => (
            <button
              key={t}
              onClick={() => {
                setTab(t);
                if (t === "room") setSelectedPackageId(null);
                else setSelectedRoomId(null);
              }}
              className="small-caps relative px-4 py-2.5 text-sm font-medium transition-colors"
              style={{
                color: tab === t ? accent : "#8b8578",
              }}
            >
              {t === "room" ? "Rooms" : "Packages"}
              {tab === t && (
                <span
                  className="absolute bottom-0 left-0 right-0 h-[2px]"
                  style={{ backgroundColor: accent }}
                />
              )}
            </button>
          ))}
        </div>
      )}

      {/* Room cards */}
      {tab === "room" && (
        <div className="mt-4 space-y-3">
          {rooms.map((room) => {
            const isSelected = selectedRoomId === room.id;
            return (
              <button
                key={room.id}
                onClick={() => setSelectedRoomId(room.id)}
                className="w-full rounded-[2px] border p-4 text-left transition-all"
                style={{
                  borderColor: isSelected ? accent : "rgba(139,133,120,0.2)",
                  backgroundColor: isSelected ? `${accent}08` : "transparent",
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-base font-semibold text-text-primary">
                        {room.name}
                      </h3>
                      <span className="small-caps rounded-[2px] border border-river-rock/30 bg-linen px-1.5 py-0.5 text-[10px] font-medium text-text-secondary">
                        {ROOM_TYPE_LABELS[room.type] ?? room.type}
                      </span>
                    </div>
                    {room.description && (
                      <p className="mt-1 line-clamp-2 text-xs text-text-secondary">
                        {room.description}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-secondary">
                      <span>Sleeps {room.capacity}</span>
                      {room.amenities.length > 0 && (
                        <span>{room.amenities.slice(0, 3).join(" · ")}</span>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="font-display text-lg font-semibold text-text-primary">
                      {formatCurrency(room.pricing.total)}
                    </p>
                    <p className="text-[10px] text-text-secondary">
                      {formatCurrency(room.rate)}/night
                    </p>
                    {room.pricing.early_bird_discount_pct > 0 && (
                      <p className="text-[10px] font-medium text-success">
                        {room.pricing.early_bird_discount_pct}% early-bird discount
                      </p>
                    )}
                  </div>
                </div>

                {/* Selection indicator */}
                <div className="mt-3 flex items-center gap-2">
                  <div
                    className="flex h-4 w-4 items-center justify-center rounded-full border transition-colors"
                    style={{
                      borderColor: isSelected ? accent : "rgba(139,133,120,0.4)",
                      backgroundColor: isSelected ? accent : "transparent",
                    }}
                  >
                    {isSelected && (
                      <div className="h-1.5 w-1.5 rounded-full bg-midnight" />
                    )}
                  </div>
                  <span className="text-xs text-text-secondary">
                    {isSelected ? "Selected" : "Select this room"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Package cards */}
      {tab === "package" && (
        <div className="mt-4 space-y-3">
          {packages.map((pkg) => {
            const isSelected = selectedPackageId === pkg.id;
            const includes = [
              pkg.includes_rooms && "Lodging",
              pkg.includes_meals && "Meals",
              pkg.includes_guides && "Guided Trips",
            ].filter(Boolean);

            return (
              <button
                key={pkg.id}
                onClick={() => setSelectedPackageId(pkg.id)}
                className="w-full rounded-[2px] border p-4 text-left transition-all"
                style={{
                  borderColor: isSelected ? accent : "rgba(139,133,120,0.2)",
                  backgroundColor: isSelected ? `${accent}08` : "transparent",
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-base font-semibold text-text-primary">
                      {pkg.name}
                    </h3>
                    {pkg.description && (
                      <p className="mt-1 line-clamp-2 text-xs text-text-secondary">
                        {pkg.description}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-text-secondary">
                      <span>{pkg.nights} night{pkg.nights !== 1 ? "s" : ""}</span>
                      {includes.length > 0 && (
                        <span>Includes: {includes.join(", ")}</span>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="font-display text-lg font-semibold text-text-primary">
                      {formatCurrency(pkg.pricing.total)}
                    </p>
                    <p className="text-[10px] text-text-secondary">
                      {formatCurrency(pkg.base_rate)}/night
                    </p>
                    {pkg.pricing.early_bird_discount_pct > 0 && (
                      <p className="text-[10px] font-medium text-success">
                        {pkg.pricing.early_bird_discount_pct}% early-bird discount
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <div
                    className="flex h-4 w-4 items-center justify-center rounded-full border transition-colors"
                    style={{
                      borderColor: isSelected ? accent : "rgba(139,133,120,0.4)",
                      backgroundColor: isSelected ? accent : "transparent",
                    }}
                  >
                    {isSelected && (
                      <div className="h-1.5 w-1.5 rounded-full bg-midnight" />
                    )}
                  </div>
                  <span className="text-xs text-text-secondary">
                    {isSelected ? "Selected" : "Select this package"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Navigation */}
      <div className="mt-8 flex items-center justify-between">
        <button
          onClick={onBack}
          className="small-caps font-display text-sm font-semibold text-text-secondary transition-colors hover:text-text-primary"
        >
          &larr; Change Dates
        </button>

        <button
          onClick={handleContinue}
          disabled={!hasSelection}
          className="small-caps inline-flex items-center rounded-[2px] px-6 py-3 font-display text-sm font-semibold tracking-wide transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50"
          style={{
            backgroundColor: hasSelection ? accent : undefined,
            color: hasSelection ? "#1a1f16" : undefined,
            border: `1px solid ${hasSelection ? accent : "rgba(139,133,120,0.4)"}`,
          }}
        >
          Continue
        </button>
      </div>
    </div>
  );
}
