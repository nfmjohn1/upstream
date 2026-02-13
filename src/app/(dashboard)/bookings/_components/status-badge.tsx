import { Badge } from "@/components/ui/badge";
import type { BookingStatus } from "@/types/database";

export const BOOKING_STATUS_CONFIG: Record<
  BookingStatus,
  { variant: "success" | "warning" | "danger" | "info" | "default" | "gold"; label: string }
> = {
  inquiry: { variant: "warning", label: "Inquiry" },
  confirmed: { variant: "success", label: "Confirmed" },
  checked_in: { variant: "info", label: "Checked In" },
  checked_out: { variant: "default", label: "Checked Out" },
  completed: { variant: "default", label: "Completed" },
  cancelled: { variant: "danger", label: "Cancelled" },
};

interface BookingStatusBadgeProps {
  status: BookingStatus;
}

export function BookingStatusBadge({ status }: BookingStatusBadgeProps) {
  const config = BOOKING_STATUS_CONFIG[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
