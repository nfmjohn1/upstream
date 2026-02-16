"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, Power } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { GuideForm } from "./guide-form";
import { deleteGuide, toggleGuideActive } from "@/lib/actions/guides";
import type { Guide } from "@/types/database";

interface GuideDetailActionsProps {
  guide: Guide;
}

export function GuideDetailActions({ guide }: GuideDetailActionsProps) {
  const router = useRouter();
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function handleDelete() {
    setDeleting(true);
    setDeleteError(null);
    const result = await deleteGuide(guide.id);
    setDeleting(false);
    if ("error" in result) {
      setDeleteError(result.error);
      return;
    }
    router.push("/guides");
  }

  async function handleToggleActive() {
    setToggling(true);
    await toggleGuideActive(guide.id, !guide.active);
    setToggling(false);
    router.refresh();
  }

  return (
    <>
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="sm"
          loading={toggling}
          onClick={handleToggleActive}
        >
          <Power className="mr-2 h-4 w-4" strokeWidth={1.5} />
          {guide.active ? "Deactivate" : "Activate"}
        </Button>
        <Button variant="outline" size="sm" onClick={() => setShowEdit(true)}>
          <Pencil className="mr-2 h-4 w-4" strokeWidth={1.5} />
          Edit
        </Button>
        <Button variant="danger" size="sm" onClick={() => setShowDelete(true)}>
          <Trash2 className="mr-2 h-4 w-4" strokeWidth={1.5} />
          Delete
        </Button>
      </div>

      <GuideForm
        open={showEdit}
        onClose={() => setShowEdit(false)}
        guide={guide}
      />

      <Modal
        open={showDelete}
        onClose={() => setShowDelete(false)}
        title="Delete Guide"
        size="sm"
      >
        <p className="text-sm text-text-secondary">
          Are you sure you want to delete <strong>{guide.name}</strong>? This
          action cannot be undone.
        </p>
        {deleteError && (
          <p className="mt-3 text-sm text-danger">{deleteError}</p>
        )}
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={() => setShowDelete(false)}>
            Cancel
          </Button>
          <Button variant="danger" loading={deleting} onClick={handleDelete}>
            Delete Guide
          </Button>
        </div>
      </Modal>
    </>
  );
}
