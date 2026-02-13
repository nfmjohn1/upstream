"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { bookingSchema, type BookingInput } from "@/lib/validations/bookings";
import {
  createBooking,
  updateBooking,
  createQuickGuest,
  fetchAvailableRooms,
} from "@/lib/actions/bookings";
import { GuestCombobox } from "./guest-combobox";
import type { BookingDetail } from "@/lib/queries/bookings";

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
}

export function BookingForm({
  booking,
  packages,
  rooms: initialRooms,
  defaultRoomId,
  defaultCheckIn,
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

  const balanceDue = Math.max(0, Number(totalAmount ?? 0) - Number(depositAmount ?? 0));

  // Refresh available rooms when dates change
  useEffect(() => {
    if (!checkIn || !checkOut || checkOut <= checkIn) return;

    setLoadingRooms(true);
    fetchAvailableRooms(checkIn, checkOut, booking?.id).then((rooms) => {
      setAvailableRooms(rooms);
      setLoadingRooms(false);
    });
  }, [checkIn, checkOut, booking?.id]);

  // Auto-fill total from package or room rate
  useEffect(() => {
    if (!checkIn || !checkOut || checkOut <= checkIn) return;

    const cin = new Date(checkIn + "T12:00:00");
    const cout = new Date(checkOut + "T12:00:00");
    const nights = Math.round(
      (cout.getTime() - cin.getTime()) / (1000 * 60 * 60 * 24),
    );

    if (packageId) {
      const pkg = packages.find((p) => p.id === packageId);
      if (pkg) {
        setValue("total_amount", pkg.base_rate);
        return;
      }
    }

    if (roomId) {
      const room = availableRooms.find((r) => r.id === roomId);
      if (room) {
        setValue("total_amount", room.rate * nights);
      }
    }
  }, [packageId, roomId, checkIn, checkOut, packages, availableRooms, setValue]);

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
    const result = isEditing
      ? await updateBooking(booking.id, data)
      : await createBooking(data);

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
              <Input
                label="Total Amount"
                type="number"
                min={0}
                step={1}
                placeholder="0"
                error={errors.total_amount?.message}
                {...register("total_amount")}
              />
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
