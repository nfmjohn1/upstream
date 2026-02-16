"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Modal } from "@/components/ui/modal";
import { createGuideAssignment } from "@/lib/actions/guides";
import type { BookingForAssignment } from "@/lib/queries/guides";

interface AssignmentModalProps {
  open: boolean;
  onClose: () => void;
  guideId: string;
  date: string;
  waters: { id: string; name: string }[];
  boats: { id: string; name: string }[];
  tripTypes: { id: string; name: string }[];
}

export function AssignmentModal({
  open,
  onClose,
  guideId,
  date,
  waters,
  boats,
  tripTypes,
}: AssignmentModalProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [bookings, setBookings] = useState<BookingForAssignment[]>([]);
  const [loading, setLoading] = useState(false);

  const [bookingId, setBookingId] = useState("");
  const [waterId, setWaterId] = useState("");
  const [boatId, setBoatId] = useState("");
  const [tripTypeId, setTripTypeId] = useState("");

  // Fetch bookings for this date when modal opens
  useEffect(() => {
    if (!open || !date) return;

    async function fetchBookings() {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/guides/bookings-for-date?date=${date}`,
        );
        if (res.ok) {
          const data = await res.json();
          setBookings(data);
        }
      } catch {
        // Fall back silently
      }
      setLoading(false);
    }

    fetchBookings();
  }, [open, date]);

  function handleClose() {
    setError(null);
    setBookingId("");
    setWaterId("");
    setBoatId("");
    setTripTypeId("");
    onClose();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!bookingId) {
      setError("Please select a booking");
      return;
    }

    setSubmitting(true);
    setError(null);

    const result = await createGuideAssignment({
      booking_id: bookingId,
      guide_id: guideId,
      date,
      water_id: waterId || null,
      boat_id: boatId || null,
      trip_type_id: tripTypeId || null,
    });

    setSubmitting(false);

    if ("error" in result) {
      setError(result.error);
      return;
    }

    handleClose();
    router.refresh();
  }

  const formattedDate = date
    ? new Date(date + "T12:00:00").toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
      })
    : "";

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Assign Guide"
      size="md"
    >
      <p className="mb-4 text-sm text-text-secondary">
        Assign guide for <strong>{formattedDate}</strong>
      </p>

      {error && (
        <AlertBanner variant="danger" className="mb-4">
          {error}
        </AlertBanner>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Booking Selection */}
        <div>
          <label className="small-caps mb-1 block text-sm font-medium text-text-secondary">
            Booking
          </label>
          {loading ? (
            <p className="py-2 text-sm text-text-secondary">
              Loading bookings...
            </p>
          ) : bookings.length === 0 ? (
            <p className="py-2 text-sm text-text-secondary">
              No active bookings on this date
            </p>
          ) : (
            <select
              value={bookingId}
              onChange={(e) => setBookingId(e.target.value)}
              className="w-full rounded-[2px] border border-river-rock/20 bg-parchment px-3 py-2 font-body text-sm text-text-primary focus:border-aged-gold focus:outline-none"
            >
              <option value="">Select booking...</option>
              {bookings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.guest_name} ({b.check_in} to {b.check_out})
                </option>
              ))}
            </select>
          )}
        </div>

        <Select
          label="Water / Destination"
          value={waterId}
          onChange={(e) => setWaterId((e.target as HTMLSelectElement).value)}
          options={[
            { value: "", label: "Not assigned" },
            ...waters.map((w) => ({ value: w.id, label: w.name })),
          ]}
        />

        <Select
          label="Boat"
          value={boatId}
          onChange={(e) => setBoatId((e.target as HTMLSelectElement).value)}
          options={[
            { value: "", label: "Not assigned" },
            ...boats.map((b) => ({ value: b.id, label: b.name })),
          ]}
        />

        <Select
          label="Trip Type"
          value={tripTypeId}
          onChange={(e) => setTripTypeId((e.target as HTMLSelectElement).value)}
          options={[
            { value: "", label: "Not specified" },
            ...tripTypes.map((t) => ({ value: t.id, label: t.name })),
          ]}
        />

        <div className="flex justify-end gap-3 border-t border-river-rock/10 pt-4">
          <Button type="button" variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            loading={submitting}
            disabled={!bookingId || loading}
          >
            Assign Guide
          </Button>
        </div>
      </form>
    </Modal>
  );
}
