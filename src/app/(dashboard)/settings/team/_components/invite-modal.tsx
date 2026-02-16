"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Modal } from "@/components/ui/modal";
import {
  inviteStaffSchema,
  type InviteStaffInput,
} from "@/lib/validations/staff";
import { inviteStaffMember } from "@/lib/actions/staff";

const ROLE_OPTIONS = [
  { value: "manager", label: "Manager" },
  { value: "front_desk", label: "Front Desk" },
  { value: "guide", label: "Guide" },
  { value: "kitchen", label: "Kitchen" },
];

interface Props {
  open: boolean;
  onClose: () => void;
}

export function InviteModal({ open, onClose }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<InviteStaffInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(inviteStaffSchema) as any,
    defaultValues: {
      email: "",
      role: "front_desk",
    },
  });

  async function onSubmit(data: InviteStaffInput) {
    setError(null);
    setSuccess(false);

    const result = await inviteStaffMember(data);

    if ("error" in result) {
      setError(result.error);
      return;
    }

    setSuccess(true);
    reset();
    router.refresh();

    // Auto-close after short delay
    setTimeout(() => {
      setSuccess(false);
      onClose();
    }, 1500);
  }

  function handleClose() {
    setError(null);
    setSuccess(false);
    reset();
    onClose();
  }

  return (
    <Modal open={open} onClose={handleClose} title="Invite Team Member" size="sm">
      {error && (
        <AlertBanner variant="danger" className="mb-4">
          {error}
        </AlertBanner>
      )}

      {success && (
        <AlertBanner variant="success" className="mb-4">
          Invitation sent!
        </AlertBanner>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Input
          label="Email Address"
          type="email"
          placeholder="staff@yourlodge.com"
          error={errors.email?.message}
          {...register("email")}
        />

        <Select
          label="Role"
          options={ROLE_OPTIONS}
          error={errors.role?.message}
          {...register("role")}
        />

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" type="button" onClick={handleClose}>
            Cancel
          </Button>
          <Button loading={isSubmitting}>Send Invitation</Button>
        </div>
      </form>
    </Modal>
  );
}
