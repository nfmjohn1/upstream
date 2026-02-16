"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Modal } from "@/components/ui/modal";
import {
  createGuideAssignment,
  deleteGuideAssignment,
} from "@/lib/actions/guides";
import type { BookingGuideDetail } from "@/lib/queries/bookings";
import type { Guide } from "@/types/database";

interface GuideAssignmentActionsProps {
  bookingId: string;
  checkIn: string;
  checkOut: string;
  guideAssignments: BookingGuideDetail[];
  waters: { id: string; name: string }[];
  boats: { id: string; name: string }[];
  tripTypes: { id: string; name: string }[];
  guides: { id: string; name: string }[];
}

export function GuideAssignmentActions({
  bookingId,
  checkIn,
  checkOut,
  guideAssignments,
  waters,
  boats,
  tripTypes,
  guides,
}: GuideAssignmentActionsProps) {
  const router = useRouter();
  const [showAdd, setShowAdd] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [guideId, setGuideId] = useState("");
  const [date, setDate] = useState("");
  const [waterId, setWaterId] = useState("");
  const [boatId, setBoatId] = useState("");
  const [tripTypeId, setTripTypeId] = useState("");

  function handleCloseAdd() {
    setShowAdd(false);
    setError(null);
    setGuideId("");
    setDate("");
    setWaterId("");
    setBoatId("");
    setTripTypeId("");
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!guideId || !date) {
      setError("Guide and date are required");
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

    handleCloseAdd();
    router.refresh();
  }

  async function handleDelete(assignmentId: string) {
    setDeletingId(assignmentId);
    await deleteGuideAssignment(assignmentId);
    setDeletingId(null);
    router.refresh();
  }

  return (
    <>
      {/* Add button for the card header */}
      <Button variant="outline" size="sm" onClick={() => setShowAdd(true)}>
        <Plus className="mr-1 h-3.5 w-3.5" strokeWidth={1.5} />
        Add
      </Button>

      {/* Delete buttons rendered inline (caller passes these per row) */}
      {/* The shell will call handleDelete directly */}

      {/* Add Assignment Modal */}
      <Modal
        open={showAdd}
        onClose={handleCloseAdd}
        title="Add Guide Assignment"
        size="md"
      >
        {error && (
          <AlertBanner variant="danger" className="mb-4">
            {error}
          </AlertBanner>
        )}

        <form onSubmit={handleAdd} className="space-y-4">
          <Select
            label="Guide"
            value={guideId}
            onChange={(e) =>
              setGuideId((e.target as HTMLSelectElement).value)
            }
            options={[
              { value: "", label: "Select guide..." },
              ...guides.map((g) => ({ value: g.id, label: g.name })),
            ]}
          />

          <Input
            label="Date"
            type="date"
            value={date}
            min={checkIn}
            max={checkOut}
            onChange={(e) => setDate(e.target.value)}
          />

          <Select
            label="Water / Destination"
            value={waterId}
            onChange={(e) =>
              setWaterId((e.target as HTMLSelectElement).value)
            }
            options={[
              { value: "", label: "Not assigned" },
              ...waters.map((w) => ({ value: w.id, label: w.name })),
            ]}
          />

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Boat"
              value={boatId}
              onChange={(e) =>
                setBoatId((e.target as HTMLSelectElement).value)
              }
              options={[
                { value: "", label: "Not assigned" },
                ...boats.map((b) => ({ value: b.id, label: b.name })),
              ]}
            />
            <Select
              label="Trip Type"
              value={tripTypeId}
              onChange={(e) =>
                setTripTypeId((e.target as HTMLSelectElement).value)
              }
              options={[
                { value: "", label: "Not specified" },
                ...tripTypes.map((t) => ({ value: t.id, label: t.name })),
              ]}
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-river-rock/10 pt-4">
            <Button type="button" variant="outline" onClick={handleCloseAdd}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Add Assignment
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

// Export the delete handler as a separate component for table rows
export function GuideAssignmentDeleteButton({
  assignmentId,
}: {
  assignmentId: string;
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    await deleteGuideAssignment(assignmentId);
    setDeleting(false);
    router.refresh();
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleDelete}
      loading={deleting}
      title="Remove assignment"
    >
      <Trash2 className="h-3.5 w-3.5 text-danger" strokeWidth={1.5} />
    </Button>
  );
}
