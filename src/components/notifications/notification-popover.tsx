"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  CalendarPlus,
  DollarSign,
  AlertTriangle,
  UserX,
  ShieldAlert,
  FileWarning,
  Check,
  CheckCheck,
  Trash2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { createClient } from "@/lib/supabase/client";
import {
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} from "@/lib/actions/notifications";
import type { Notification, NotificationType } from "@/types/database";

// ---------------------------------------------------------------------------
// Notification type metadata
// ---------------------------------------------------------------------------

const TYPE_META: Record<
  NotificationType,
  { icon: typeof Bell; label: string; color: string }
> = {
  new_booking: {
    icon: CalendarPlus,
    label: "New Booking",
    color: "text-success",
  },
  payment_received: {
    icon: DollarSign,
    label: "Payment",
    color: "text-success",
  },
  balance_overdue: {
    icon: AlertTriangle,
    label: "Overdue",
    color: "text-danger",
  },
  guide_availability_change: {
    icon: UserX,
    label: "Guide",
    color: "text-warning",
  },
  overbooking_warning: {
    icon: ShieldAlert,
    label: "Overbooking",
    color: "text-danger",
  },
  waiver_not_signed: {
    icon: FileWarning,
    label: "Waiver",
    color: "text-copper",
  },
};

// ---------------------------------------------------------------------------
// Relative time formatter
// ---------------------------------------------------------------------------

function timeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMs = now - then;
  const diffMin = Math.floor(diffMs / 60_000);

  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;

  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;

  const diffDays = Math.floor(diffHrs / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function NotificationPopover() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Fetch notifications on mount
  const fetchNotifications = useCallback(async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(30);

    setNotifications((data as Notification[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Realtime subscription for new notifications
  useEffect(() => {
    const supabase = createClient();
    let userId: string | null = null;

    async function subscribe() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      userId = user.id;

      supabase
        .channel("notifications")
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "notifications",
            filter: `user_id=eq.${userId}`,
          },
          (payload) => {
            const newNotif = payload.new as Notification;
            setNotifications((prev) => [newNotif, ...prev].slice(0, 50));
          },
        )
        .subscribe();
    }

    subscribe();

    return () => {
      supabase.removeChannel(supabase.channel("notifications"));
    };
  }, []);

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        panelRef.current &&
        !panelRef.current.contains(e.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    if (open) document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open]);

  // Handlers
  async function handleMarkRead(id: string) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
    await markNotificationRead(id);
  }

  async function handleMarkAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    await markAllNotificationsRead();
  }

  async function handleDelete(id: string) {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    await deleteNotification(id);
  }

  function handleClick(notif: Notification) {
    if (!notif.read) handleMarkRead(notif.id);
    if (notif.link) {
      router.push(notif.link);
      setOpen(false);
    }
  }

  return (
    <div className="relative">
      {/* Bell button */}
      <button
        ref={buttonRef}
        onClick={() => setOpen((prev) => !prev)}
        className="relative rounded-[2px] p-2 text-river-rock transition-colors hover:text-text-primary"
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ""}`}
      >
        <Bell className="h-5 w-5" strokeWidth={1.5} />
        {unreadCount > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-aged-gold px-1 text-[10px] font-semibold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown panel */}
      {open && (
        <div
          ref={panelRef}
          className="absolute right-0 top-full mt-2 w-96 rounded-[2px] border border-river-rock/20 bg-white shadow-lg"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-river-rock/20 px-4 py-3">
            <h3 className="font-display text-sm font-semibold text-text-primary">
              Notifications
            </h3>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="flex items-center gap-1 rounded-[2px] px-2 py-1 text-xs text-river-rock transition-colors hover:text-aged-gold"
                  title="Mark all as read"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  <span className="small-caps">Mark all read</span>
                </button>
              )}
              <button
                onClick={() => setOpen(false)}
                className="rounded-[2px] p-1 text-river-rock transition-colors hover:text-text-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Notification list */}
          <div className="max-h-96 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-8 text-sm text-river-rock">
                Loading...
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Bell className="mb-2 h-8 w-8 text-river-rock/40" strokeWidth={1} />
                <p className="text-sm text-river-rock">No notifications yet</p>
              </div>
            ) : (
              notifications.map((notif) => {
                const meta = TYPE_META[notif.type] ?? TYPE_META.new_booking;
                const Icon = meta.icon;
                return (
                  <div
                    key={notif.id}
                    className={cn(
                      "group flex items-start gap-3 border-b border-river-rock/10 px-4 py-3 transition-colors last:border-b-0",
                      !notif.read && "bg-aged-gold/5",
                      notif.link && "cursor-pointer hover:bg-linen",
                    )}
                    onClick={() => handleClick(notif)}
                  >
                    {/* Icon */}
                    <div
                      className={cn(
                        "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] bg-linen",
                        meta.color,
                      )}
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.5} />
                    </div>

                    {/* Content */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={cn(
                            "text-sm leading-snug",
                            notif.read
                              ? "text-text-secondary"
                              : "font-medium text-text-primary",
                          )}
                        >
                          {notif.message}
                        </p>
                        {!notif.read && (
                          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-aged-gold" />
                        )}
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="small-caps text-[10px] text-river-rock">
                          {meta.label}
                        </span>
                        <span className="text-[10px] text-river-rock/60">
                          {timeAgo(notif.created_at)}
                        </span>
                      </div>
                    </div>

                    {/* Actions (on hover) */}
                    <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                      {!notif.read && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMarkRead(notif.id);
                          }}
                          className="rounded-[2px] p-1 text-river-rock hover:text-success"
                          title="Mark as read"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(notif.id);
                        }}
                        className="rounded-[2px] p-1 text-river-rock hover:text-danger"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
