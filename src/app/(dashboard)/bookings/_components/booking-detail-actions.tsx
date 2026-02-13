"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { BookingStatusAction } from "./booking-status-action";
import { deleteBooking } from "@/lib/actions/bookings";
import type { BookingStatus } from "@/types/database";

interface BookingDetailActionsProps {
  bookingId: string;
  status: BookingStatus;
  guestName: string;
}

export function BookingDetailActions({
  bookingId,
  status,
  guestName,
}: BookingDetailActionsProps) {
  const router = useRouter();
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const canDelete = ["inquiry", "cancelled"].includes(status);

  async function handleDelete() {
    setDeleting(true);
    setDeleteError(null);
    const result = await deleteBooking(bookingId);
    setDeleting(false);
    if ("error" in result) {
      setDeleteError(result.error);
      return;
    }
    router.push("/bookings");
  }

  return (
    <>
      <div className="flex items-center gap-3">
        <BookingStatusAction bookingId={bookingId} currentStatus={status} />
        <Link href={`/bookings/${bookingId}/edit`}>
          <Button variant="outline" size="sm">
            <Pencil className="mr-2 h-4 w-4" strokeWidth={1.5} />
            Edit
          </Button>
        </Link>
        {canDelete && (
          <Button
            variant="danger"
            size="sm"
            onClick={() => setShowDelete(true)}
          >
            <Trash2 className="mr-2 h-4 w-4" strokeWidth={1.5} />
            Delete
          </Button>
        )}
      </div>

      <Modal
        open={showDelete}
        onClose={() => setShowDelete(false)}
        title="Delete Booking"
        size="sm"
      >
        <p className="text-sm text-text-secondary">
          Are you sure you want to delete the booking for{" "}
          <strong>{guestName}</strong>? This action cannot be undone.
        </p>
        {deleteError && (
          <p className="mt-3 text-sm text-danger">{deleteError}</p>
        )}
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={() => setShowDelete(false)}>
            Cancel
          </Button>
          <Button variant="danger" loading={deleting} onClick={handleDelete}>
            Delete Booking
          </Button>
        </div>
      </Modal>
    </>
  );
}
