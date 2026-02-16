"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { EquipmentForm } from "./equipment-form";
import { deleteEquipment } from "@/lib/actions/equipment";
import type { Equipment } from "@/types/database";

interface EquipmentDetailActionsProps {
  equipment: Equipment;
}

export function EquipmentDetailActions({
  equipment,
}: EquipmentDetailActionsProps) {
  const router = useRouter();
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function handleDelete() {
    setDeleting(true);
    setDeleteError(null);
    const result = await deleteEquipment(equipment.id);
    setDeleting(false);
    if ("error" in result) {
      setDeleteError(result.error);
      return;
    }
    router.push("/equipment");
  }

  return (
    <>
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={() => setShowEdit(true)}>
          <Pencil className="mr-2 h-4 w-4" strokeWidth={1.5} />
          Edit
        </Button>
        <Button
          variant="danger"
          size="sm"
          onClick={() => setShowDelete(true)}
        >
          <Trash2 className="mr-2 h-4 w-4" strokeWidth={1.5} />
          Delete
        </Button>
      </div>

      <EquipmentForm
        open={showEdit}
        onClose={() => setShowEdit(false)}
        equipment={equipment}
      />

      <Modal
        open={showDelete}
        onClose={() => setShowDelete(false)}
        title="Delete Equipment"
        size="sm"
      >
        <p className="text-sm text-text-secondary">
          Are you sure you want to delete <strong>{equipment.name}</strong>?
          This action cannot be undone.
        </p>
        {deleteError && (
          <p className="mt-3 text-sm text-danger">{deleteError}</p>
        )}
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={() => setShowDelete(false)}>
            Cancel
          </Button>
          <Button variant="danger" loading={deleting} onClick={handleDelete}>
            Delete Equipment
          </Button>
        </div>
      </Modal>
    </>
  );
}
