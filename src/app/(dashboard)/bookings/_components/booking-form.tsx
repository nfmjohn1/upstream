"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ChevronDown, RotateCcw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { cn } from "@/lib/utils/cn";
import { bookingSchema, type BookingInput } from "@/lib/validations/bookings";
import {
  createBooking,
  updateBooking,
  createQuickGuest,
  fetchAvailableRooms,
} from "@/lib/actions/bookings";
import { fetchGuestTripCount } from "@/lib/actions/pricing";
import { calculatePricing } from "@/lib/utils/pricing";
import { GuestCombobox } from "./guest-combobox";
import type { BookingDetail } from "@/lib/queries/bookings";
import type { LodgePricingData } from "@/lib/queries/pricing";
import type { PricingSnapshot } from "@/types/database";

interface AvailableRoom {
  id: string;
  name: string;
  type: string;
  capacity: number;
  rate: number;
}

interface PackageOption {
  id: string;
  name: string;
  base_rate: number;
  nights: number;
}

const SOURCE_OPTIONS = [
  { value: "direct", label: "Direct" },
  { value: "website", label: "Website" },
  { value: "referral", label: "Referral" },
  { value: "repeat", label: "Repeat Guest" },
  { value: "agent", label: "Agent" },
  { value: "other", label: "Other" },
];

interface BookingFormProps {
  booking?: BookingDetail;
  packages: PackageOption[];
  rooms: AvailableRoom[];
  defaultRoomId?: string;
  defaultCheckIn?: string;
  pricingData: LodgePricingData;
}

export function BookingForm({
  booking,
  packages,
  rooms: initialRooms,
  defaultRoomId,
  defaultCheckIn,
  pricingData,
}: BookingFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [availableRooms, setAvailableRooms] =
    useState<AvailableRoom[]>(initialRooms);
  const [loadingRooms, setLoadingRooms] = useState(false);
  const [showNewGuest, setShowNewGuest] = useState(false);
  const [guestName, setGuestName] = useState<string | null>(
    booking?.guest.name ?? null,
  );
  const [newGuestName, setNewGuestName] = useState("");
  const [newGuestEmail, setNewGuestEmail] = useState("");
  const [newGuestPhone, setNewGuestPhone] = useState("");
  const [creatingGuest, setCreatingGuest] = useState(false);

  // Pricing state
  const [pricingSnapshot, setPricingSnapshot] =
    useState<PricingSnapshot | null>(booking?.pricing_snapshot ?? null);
  const [guestTripCount, setGuestTripCount] = useState(0);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [manualOverride, setManualOverride] = useState(false);

  const isEditing = !!booking;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
  } = useForm<BookingInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(bookingSchema) as any,
    defaultValues: booking
      ? {
          guest_id: booking.guest_id,
          check_in: booking.check_in,
          check_out: booking.check_out,
          room_id: booking.room_id ?? "",
          package_id: booking.package_id ?? "",
          party_size: booking.party_size,
          total_amount: booking.total_amount,
          deposit_amount: booking.deposit_amount,
          notes: booking.notes ?? "",
          source: (booking.source as BookingInput["source"]) ?? "direct",
        }
      : {
          guest_id: "",
          check_in: defaultCheckIn ?? "",
          check_out: "",
          room_id: defaultRoomId ?? "",
          package_id: "",
          party_size: 1,
          total_amount: 0,
          deposit_amount: 0,
          notes: "",
          source: "direct",
        },
  });

  const checkIn = watch("check_in");
  const checkOut = watch("check_out");
  const totalAmount = watch("total_amount");
  const depositAmount = watch("deposit_amount");
  const packageId = watch("package_id");
  const roomId = watch("room_id");
  const guestId = watch("guest_id");

  const balanceDue = Math.max(
    0,
    Number(totalAmount ?? 0) - Number(depositAmount ?? 0),
  );

  // Refresh available rooms when dates change
  useEffect(() => {
    if (!checkIn || !checkOut || checkOut <= checkIn) return;

    setLoadingRooms(true);
    fetchAvailableRooms(checkIn, checkOut, booking?.id).then((rooms) => {
      setAvailableRooms(rooms);
      setLoadingRooms(false);
    });
  }, [checkIn, checkOut, booking?.id]);

  // Fetch guest trip count for returning-guest discount
  useEffect(() => {
    if (!guestId) {
      setGuestTripCount(0);
      return;
    }
    fetchGuestTripCount(guestId).then(setGuestTripCount);
  }, [guestId]);

  // Auto-calculate total using pricing engine
  useEffect(() => {
    if (manualOverride) return;
    if (!checkIn || !checkOut || checkOut <= checkIn) return;

    let baseRate: number;
    let source: "room" | "package";

    if (packageId) {
      const pkg = packages.find((p) => p.id === packageId);
      if (!pkg) return;
      baseRate = pkg.nights > 0 ? pkg.base_rate / pkg.nights : pkg.base_rate;
      source = "package";
    } else if (roomId) {
      const room = availableRooms.find((r) => r.id === roomId);
      if (!room) return;
      baseRate = room.rate;
      source = "room";
    } else {
      setPricingSnapshot(null);
      return;
    }

    const today = new Date().toISOString().split("T")[0];
    const target = source;

    const snapshot = calculatePricing({
      baseRatePerNight: baseRate,
      baseRateSource: source,
      checkIn,
      checkOut,
      bookingCreatedDate: booking?.created_at?.split("T")[0] ?? today,
      seasonalRates: pricingData.seasonalRates.filter(
        (r) => r.applies_to === target,
      ),
      dayOfWeekRates: pricingData.dayOfWeekRates.filter(
        (r) => r.applies_to === target,
      ),
      earlyBirdRule:
        pricingData.pricingRules.find(
          (r) => r.type === "early_bird" && r.active,
        ) ?? null,
      returningGuestRule:
        pricingData.pricingRules.find(
          (r) => r.type === "returning_guest" && r.active,
        ) ?? null,
      guestTripCount,
    });

    setPricingSnapshot(snapshot);
    setValue("total_amount", snapshot.total);
  }, [
    packageId,
    roomId,
    checkIn,
    checkOut,
    guestTripCount,
    pricingData,
    manualOverride,
    packages,
    availableRooms,
    setValue,
    booking?.created_at,
  ]);

  function handleDateChange(range: {
    start: Date | null;
    end: Date | null;
  }) {
    if (range.start) {
      const d = range.start.toISOString().split("T")[0];
      setValue("check_in", d, { shouldValidate: true });
    }
    if (range.end) {
      const d = range.end.toISOString().split("T")[0];
      setValue("check_out", d, { shouldValidate: true });
    }
  }

  async function handleCreateGuest() {
    if (!newGuestName.trim()) return;
    setCreatingGuest(true);
    const result = await createQuickGuest({
      name: newGuestName.trim(),
      email: newGuestEmail.trim() || undefined,
      phone: newGuestPhone.trim() || undefined,
    });
    setCreatingGuest(false);

    if ("error" in result) {
      setError(result.error);
      return;
    }

    setValue("guest_id", result.id!, { shouldValidate: true });
    setGuestName(result.name!);
    setShowNewGuest(false);
    setNewGuestName("");
    setNewGuestEmail("");
    setNewGuestPhone("");
  }

  async function onSubmit(data: BookingInput) {
    setError(null);
    const payload = {
      ...data,
      pricing_snapshot: manualOverride ? null : pricingSnapshot,
    };
    const result = isEditing
      ? await updateBooking(booking.id, payload)
      : await createBooking(payload);

    if ("error" in result) {
      setError(result.error);
      return;
    }

    if (!isEditing && "id" in result && result.id) {
      router.push(`/bookings/${result.id}`);
    } else if (isEditing) {
      router.push(`/bookings/${booking.id}`);
    } else {
      router.push("/bookings");
    }
  }

  const roomOptions = [
    { value: "", label: "— Unassigned —" },
    ...availableRooms.map((r) => ({
      value: r.id,
      label: `${r.name} · ${r.type} · Sleeps ${r.capacity} · $${r.rate}/night`,
    })),
  ];

  const packageOptions = [
    { value: "", label: "— No Package —" },
    ...packages.map((p) => ({
      value: p.id,
      label: `${p.name} · ${p.nights} nights · $${p.base_rate.toLocaleString()}`,
    })),
  ];

  const dateValue = {
    start: checkIn ? new Date(checkIn + "T12:00:00") : null,
    end: checkOut ? new Date(checkOut + "T12:00:00") : null,
  };

  // Check if any pricing adjustments are active
  const hasAdjustments =
    pricingSnapshot &&
    pricingSnapshot.nights.length > 0 &&
    (pricingSnapshot.nights.some(
      (n) => n.seasonal_multiplier !== 1 || n.dow_multiplier !== 1,
    ) ||
      pricingSnapshot.early_bird_discount_amt > 0 ||
      pricingSnapshot.returning_guest_discount_amt > 0);

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <Link href={isEditing ? `/bookings/${booking.id}` : "/bookings"}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-1 h-4 w-4" strokeWidth={1.5} />
            {isEditing ? "Back to Booking" : "Bookings"}
          </Button>
        </Link>
      </div>

      <PageHeader
        title={isEditing ? "Edit Booking" : "New Booking"}
        subtitle={
          isEditing
            ? `Editing booking for ${booking.guest.name}`
            : "Create a new reservation"
        }
      />

      {error && (
        <AlertBanner variant="danger" onDismiss={() => setError(null)}>
          {error}
        </AlertBanner>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Guest Selection */}
        <Card>
          <CardHeader>
            <CardTitle>Guest</CardTitle>
          </CardHeader>
          <CardContent>
            <GuestCombobox
              value={watch("guest_id") || null}
              selectedName={guestName}
              onChange={(id, name) => {
                setValue("guest_id", id ?? "", { shouldValidate: true });
                setGuestName(name);
              }}
              onCreateNew={() => setShowNewGuest(true)}
              error={errors.guest_id?.message}
            />
          </CardContent>
        </Card>

        {/* Stay Details */}
        <Card>
          <CardHeader>
            <CardTitle>Stay Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <DateRangePicker
                label="Dates"
                value={dateValue}
                onChange={handleDateChange}
                minDate={isEditing ? undefined : new Date()}
                error={errors.check_in?.message || errors.check_out?.message}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Select
                  label={loadingRooms ? "Room (loading...)" : "Room"}
                  options={roomOptions}
                  error={errors.room_id?.message}
                  {...register("room_id")}
                />
                <Select
                  label="Package"
                  options={packageOptions}
                  error={errors.package_id?.message}
                  {...register("package_id")}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Party Size"
                  type="number"
                  min={1}
                  max={20}
                  error={errors.party_size?.message}
                  {...register("party_size")}
                />
                <Select
                  label="Source"
                  options={SOURCE_OPTIONS}
                  error={errors.source?.message}
                  {...register("source")}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Financial */}
        <Card>
          <CardHeader>
            <CardTitle>Financial</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <Input
                  label="Total Amount"
                  type="number"
                  min={0}
                  step={1}
                  placeholder="0"
                  error={errors.total_amount?.message}
                  {...register("total_amount", {
                    onChange: () => setManualOverride(true),
                  })}
                />
                {manualOverride && (
                  <button
                    type="button"
                    className="mt-1 flex items-center gap-1 text-xs text-aged-gold hover:underline"
                    onClick={() => setManualOverride(false)}
                  >
                    <RotateCcw className="h-3 w-3" strokeWidth={1.5} />
                    Auto-calculate
                  </button>
                )}
              </div>
              <Input
                label="Deposit Amount"
                type="number"
                min={0}
                step={1}
                placeholder="0"
                error={errors.deposit_amount?.message}
                {...register("deposit_amount")}
              />
              <div>
                <label className="small-caps mb-1 block text-sm font-medium text-text-secondary">
                  Balance Due
                </label>
                <div
                  className={`flex h-[42px] items-center rounded-[2px] border border-river-rock/20 bg-linen px-3 font-mono-upstream text-sm font-semibold ${
                    balanceDue > 0 ? "text-danger" : "text-success"
                  }`}
                >
                  {balanceDue > 0
                    ? `$${balanceDue.toLocaleString()}`
                    : "Paid"}
                </div>
              </div>
            </div>

            {/* Price Breakdown */}
            {pricingSnapshot &&
              pricingSnapshot.nights.length > 0 &&
              !manualOverride && (
                <div className="mt-4 border-t border-river-rock/10 pt-4">
                  <button
                    type="button"
                    className="small-caps flex items-center gap-1 text-xs text-text-secondary hover:text-aged-gold"
                    onClick={() => setShowBreakdown(!showBreakdown)}
                  >
                    <ChevronDown
                      className={cn(
                        "h-3 w-3 transition-transform",
                        showBreakdown && "rotate-180",
                      )}
                      strokeWidth={1.5}
                    />
                    Price Breakdown
                    {hasAdjustments && (
                      <span className="ml-1 text-aged-gold">
                        (adjustments applied)
                      </span>
                    )}
                  </button>

                  {showBreakdown && (
                    <div className="mt-3 space-y-3">
                      {/* Per-night table */}
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="small-caps text-text-secondary">
                              <th className="pb-1 text-left font-medium">
                                Night
                              </th>
                              <th className="pb-1 text-right font-medium">
                                Base
                              </th>
                              <th className="pb-1 text-right font-medium">
                                Season
                              </th>
                              <th className="pb-1 text-right font-medium">
                                DOW
                              </th>
                              <th className="pb-1 text-right font-medium">
                                Total
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {pricingSnapshot.nights.map((n) => (
                              <tr
                                key={n.date}
                                className="border-t border-river-rock/5 font-mono-upstream"
                              >
                                <td className="py-1 text-text-secondary">
                                  {formatDateShort(n.date)}
                                </td>
                                <td className="py-1 text-right">
                                  ${n.base}
                                </td>
                                <td
                                  className={cn(
                                    "py-1 text-right",
                                    n.seasonal_multiplier !== 1 &&
                                      "text-aged-gold",
                                  )}
                                >
                                  {n.seasonal_multiplier !== 1
                                    ? `${n.seasonal_multiplier}x`
                                    : "—"}
                                </td>
                                <td
                                  className={cn(
                                    "py-1 text-right",
                                    n.dow_multiplier !== 1 && "text-aged-gold",
                                  )}
                                >
                                  {n.dow_multiplier !== 1
                                    ? `${n.dow_multiplier}x`
                                    : "—"}
                                </td>
                                <td className="py-1 text-right font-semibold">
                                  ${n.night_total.toLocaleString()}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Subtotal + discounts */}
                      <div className="space-y-1 border-t border-river-rock/10 pt-2">
                        <div className="flex justify-between text-xs">
                          <span className="text-text-secondary">Subtotal</span>
                          <span className="font-mono-upstream">
                            ${pricingSnapshot.subtotal.toLocaleString()}
                          </span>
                        </div>
                        {pricingSnapshot.early_bird_discount_amt > 0 && (
                          <div className="flex justify-between text-xs text-success">
                            <span>
                              Early Bird (-
                              {pricingSnapshot.early_bird_discount_pct}%)
                            </span>
                            <span className="font-mono-upstream">
                              -$
                              {pricingSnapshot.early_bird_discount_amt.toLocaleString()}
                            </span>
                          </div>
                        )}
                        {pricingSnapshot.returning_guest_discount_amt > 0 && (
                          <div className="flex justify-between text-xs text-success">
                            <span>
                              Returning Guest (-
                              {pricingSnapshot.returning_guest_discount_pct}%)
                            </span>
                            <span className="font-mono-upstream">
                              -$
                              {pricingSnapshot.returning_guest_discount_amt.toLocaleString()}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between border-t border-river-rock/10 pt-1 text-sm font-semibold">
                          <span>Total</span>
                          <span className="font-mono-upstream">
                            ${pricingSnapshot.total.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
          </CardContent>
        </Card>

        {/* Notes */}
        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="Special requests, dietary needs, gear requirements..."
              error={errors.notes?.message}
              {...register("notes")}
            />
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex justify-end gap-3">
          <Link href={isEditing ? `/bookings/${booking.id}` : "/bookings"}>
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </Link>
          <Button type="submit" loading={isSubmitting}>
            {isEditing ? "Save Changes" : "Create Booking"}
          </Button>
        </div>
      </form>

      {/* Quick Guest Modal */}
      <Modal
        open={showNewGuest}
        onClose={() => setShowNewGuest(false)}
        title="Create New Guest"
        size="sm"
      >
        <div className="space-y-4">
          <Input
            label="Name"
            placeholder="Guest name"
            value={newGuestName}
            onChange={(e) => setNewGuestName(e.target.value)}
          />
          <Input
            label="Email"
            type="email"
            placeholder="Optional"
            value={newGuestEmail}
            onChange={(e) => setNewGuestEmail(e.target.value)}
          />
          <Input
            label="Phone"
            placeholder="Optional"
            value={newGuestPhone}
            onChange={(e) => setNewGuestPhone(e.target.value)}
          />
          <div className="flex justify-end gap-3 border-t border-river-rock/10 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowNewGuest(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              loading={creatingGuest}
              onClick={handleCreateGuest}
            >
              Create Guest
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatDateShort(d: string): string {
  return new Date(d + "T12:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    weekday: "short",
  });
}
