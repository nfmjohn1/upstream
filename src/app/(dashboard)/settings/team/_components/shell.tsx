"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  MoreHorizontal,
  Mail,
  Trash2,
  RefreshCw,
  Clock,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { InviteModal } from "./invite-modal";
import {
  changeStaffRole,
  removeStaffMember,
  revokeInvitation,
  resendInvitation,
} from "@/lib/actions/staff";
import type { User, StaffInvitation, UserRole } from "@/types/database";

const ROLE_LABELS: Record<UserRole, string> = {
  owner: "Owner",
  manager: "Manager",
  front_desk: "Front Desk",
  guide: "Guide",
  kitchen: "Kitchen",
};

const ROLE_COLORS: Record<UserRole, string> = {
  owner: "bg-aged-gold/15 text-aged-gold",
  manager: "bg-info/15 text-info",
  front_desk: "bg-success/15 text-success",
  guide: "bg-copper/15 text-copper",
  kitchen: "bg-river-rock/15 text-river-rock",
};

const ASSIGNABLE_ROLES: { value: UserRole; label: string }[] = [
  { value: "manager", label: "Manager" },
  { value: "front_desk", label: "Front Desk" },
  { value: "guide", label: "Guide" },
  { value: "kitchen", label: "Kitchen" },
];

interface Props {
  members: User[];
  invitations: StaffInvitation[];
  currentUserId: string;
  currentUserRole: UserRole;
}

export function TeamShell({
  members,
  invitations,
  currentUserId,
  currentUserRole,
}: Props) {
  const [showInvite, setShowInvite] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const isOwner = currentUserRole === "owner";

  function handleChangeRole(userId: string, newRole: UserRole) {
    setOpenMenu(null);
    startTransition(async () => {
      await changeStaffRole({ userId, newRole });
      router.refresh();
    });
  }

  function handleRemoveMember(userId: string, name: string) {
    setOpenMenu(null);
    if (!confirm(`Remove ${name} from your lodge? This cannot be undone.`)) {
      return;
    }
    startTransition(async () => {
      await removeStaffMember(userId);
      router.refresh();
    });
  }

  function handleRevokeInvite(id: string) {
    startTransition(async () => {
      await revokeInvitation(id);
      router.refresh();
    });
  }

  function handleResendInvite(id: string) {
    startTransition(async () => {
      await resendInvitation(id);
      router.refresh();
    });
  }

  return (
    <div className="space-y-8">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-text-primary">
            Team Members
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            {members.length} member{members.length !== 1 ? "s" : ""}
            {invitations.length > 0 &&
              ` · ${invitations.length} pending invitation${invitations.length !== 1 ? "s" : ""}`}
          </p>
        </div>
        {(isOwner || currentUserRole === "manager") && (
          <Button onClick={() => setShowInvite(true)}>
            <Plus className="mr-2 h-4 w-4" strokeWidth={1.5} />
            Invite
          </Button>
        )}
      </div>

      {/* Members Table */}
      {members.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No team members"
          description="Invite your first team member to get started."
          actionLabel="Invite"
          onAction={() => setShowInvite(true)}
        />
      ) : (
        <div className="overflow-hidden rounded-[2px] border border-river-rock/20">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-river-rock/20 bg-linen/50">
                <th className="small-caps px-4 py-3 text-xs font-medium text-text-secondary">
                  Name
                </th>
                <th className="small-caps px-4 py-3 text-xs font-medium text-text-secondary">
                  Email
                </th>
                <th className="small-caps px-4 py-3 text-xs font-medium text-text-secondary">
                  Role
                </th>
                <th className="small-caps px-4 py-3 text-xs font-medium text-text-secondary">
                  Joined
                </th>
                {isOwner && (
                  <th className="small-caps px-4 py-3 text-right text-xs font-medium text-text-secondary">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-river-rock/10">
              {members.map((member) => {
                const isSelf = member.id === currentUserId;
                return (
                  <tr
                    key={member.id}
                    className={cn(
                      "transition-colors hover:bg-linen/30",
                      isPending && "opacity-60",
                    )}
                  >
                    <td className="px-4 py-3 font-medium text-text-primary">
                      {member.name}
                      {isSelf && (
                        <span className="small-caps ml-2 text-xs text-text-secondary">
                          (you)
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-text-secondary">
                      {member.email}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "small-caps inline-block rounded-[2px] px-2 py-0.5 text-xs font-medium",
                          ROLE_COLORS[member.role],
                        )}
                      >
                        {ROLE_LABELS[member.role]}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-text-secondary">
                      {new Date(member.created_at).toLocaleDateString()}
                    </td>
                    {isOwner && (
                      <td className="px-4 py-3 text-right">
                        {!isSelf && member.role !== "owner" && (
                          <div className="relative inline-block">
                            <button
                              onClick={() =>
                                setOpenMenu(
                                  openMenu === member.id ? null : member.id,
                                )
                              }
                              className="rounded-[2px] p-1 text-river-rock transition-colors hover:text-text-primary"
                            >
                              <MoreHorizontal
                                className="h-4 w-4"
                                strokeWidth={1.5}
                              />
                            </button>
                            {openMenu === member.id && (
                              <MemberMenu
                                member={member}
                                onChangeRole={handleChangeRole}
                                onRemove={handleRemoveMember}
                                onClose={() => setOpenMenu(null)}
                              />
                            )}
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pending Invitations */}
      {invitations.length > 0 && (
        <div className="space-y-4">
          <h3 className="small-caps text-sm font-medium text-text-secondary">
            Pending Invitations
          </h3>
          <div className="overflow-hidden rounded-[2px] border border-river-rock/20">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-river-rock/20 bg-linen/50">
                  <th className="small-caps px-4 py-3 text-xs font-medium text-text-secondary">
                    Email
                  </th>
                  <th className="small-caps px-4 py-3 text-xs font-medium text-text-secondary">
                    Role
                  </th>
                  <th className="small-caps px-4 py-3 text-xs font-medium text-text-secondary">
                    Expires
                  </th>
                  <th className="small-caps px-4 py-3 text-right text-xs font-medium text-text-secondary">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-river-rock/10">
                {invitations.map((inv) => (
                  <tr
                    key={inv.id}
                    className={cn(
                      "transition-colors hover:bg-linen/30",
                      isPending && "opacity-60",
                    )}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Mail
                          className="h-4 w-4 text-river-rock"
                          strokeWidth={1.5}
                        />
                        <span className="font-mono text-xs text-text-primary">
                          {inv.email}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "small-caps inline-block rounded-[2px] px-2 py-0.5 text-xs font-medium",
                          ROLE_COLORS[inv.role],
                        )}
                      >
                        {ROLE_LABELS[inv.role]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 text-xs text-text-secondary">
                        <Clock className="h-3 w-3" strokeWidth={1.5} />
                        {new Date(inv.expires_at).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleResendInvite(inv.id)}
                          className="rounded-[2px] p-1 text-river-rock transition-colors hover:text-aged-gold"
                          title="Resend invitation"
                        >
                          <RefreshCw
                            className="h-4 w-4"
                            strokeWidth={1.5}
                          />
                        </button>
                        <button
                          onClick={() => handleRevokeInvite(inv.id)}
                          className="rounded-[2px] p-1 text-river-rock transition-colors hover:text-danger"
                          title="Revoke invitation"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Invite Modal */}
      <InviteModal open={showInvite} onClose={() => setShowInvite(false)} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Dropdown menu for changing role / removing member
// ---------------------------------------------------------------------------

function MemberMenu({
  member,
  onChangeRole,
  onRemove,
  onClose,
}: {
  member: User;
  onChangeRole: (userId: string, role: UserRole) => void;
  onRemove: (userId: string, name: string) => void;
  onClose: () => void;
}) {
  return (
    <>
      {/* Backdrop to close menu */}
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div className="absolute right-0 top-full z-50 mt-1 w-48 rounded-[2px] border border-river-rock/20 bg-parchment py-1 shadow-sm">
        <div className="small-caps border-b border-river-rock/10 px-3 py-1.5 text-[10px] font-medium text-text-secondary">
          Change Role
        </div>
        {ASSIGNABLE_ROLES.map((r) => (
          <button
            key={r.value}
            disabled={member.role === r.value}
            onClick={() => onChangeRole(member.id, r.value)}
            className={cn(
              "w-full px-3 py-1.5 text-left text-sm transition-colors hover:bg-linen",
              member.role === r.value
                ? "font-medium text-aged-gold"
                : "text-text-primary",
            )}
          >
            {r.label}
            {member.role === r.value && " (current)"}
          </button>
        ))}
        <div className="border-t border-river-rock/10 pt-1">
          <button
            onClick={() => onRemove(member.id, member.name)}
            className="w-full px-3 py-1.5 text-left text-sm text-danger transition-colors hover:bg-danger/5"
          >
            Remove from lodge
          </button>
        </div>
      </div>
    </>
  );
}
