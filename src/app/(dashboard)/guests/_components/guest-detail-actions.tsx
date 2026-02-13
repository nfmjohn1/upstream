"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { GuestForm } from "./guest-form";
import { deleteGuest } from "@/lib/actions/guests";
import type { Guest } from "@/types/database";

interface GuestDetailActionsProps {
  guest: Guest;
}

export function GuestDetailActions({ guest }: GuestDetailActionsProps) {
  const router = useRouter();
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function handleDelete() {
    setDeleting(true);
    setDeleteError(null);
    const result = await deleteGuest(guest.id);
    setDeleting(false);
    if ("error" in result) {
      setDeleteError(result.error);
      return;
    }
    router.push("/guests");
  }

  return (
    <>
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={() => setShowEdit(true)}>
          <Pencil className="mr-2 h-4 w-4" strokeWidth={1.5} />
          Edit
        </Button>
        <Button variant="danger" size="sm" onClick={() => setShowDelete(true)}>
          <Trash2 className="mr-2 h-4 w-4" strokeWidth={1.5} />
          Delete
        </Button>
      </div>

      <GuestForm
        open={showEdit}
        onClose={() => setShowEdit(false)}
        guest={guest}
      />

      <Modal
        open={showDelete}
        onClose={() => setShowDelete(false)}
        title="Delete Guest"
        size="sm"
      >
        <p className="text-sm text-text-secondary">
          Are you sure you want to delete <strong>{guest.name}</strong>? This
          action cannot be undone. All trip history will be preserved in
          bookings.
        </p>
        {deleteError && (
          <p className="mt-3 text-sm text-danger">{deleteError}</p>
        )}
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={() => setShowDelete(false)}>
            Cancel
          </Button>
          <Button variant="danger" loading={deleting} onClick={handleDelete}>
            Delete Guest
          </Button>
        </div>
      </Modal>
    </>
  );
}
