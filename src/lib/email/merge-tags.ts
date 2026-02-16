export interface MergeTagContext {
  guest_name: string;
  guest_email: string;
  lodge_name: string;
  lodge_phone: string;
  lodge_email: string;
  lodge_location: string;
  check_in: string;
  check_out: string;
  nights: string;
  room_name: string;
  package_name: string;
  party_size: string;
  total_amount: string;
  deposit_amount: string;
  balance_due: string;
  guide_name: string;
  portal_url: string;
  payment_link: string;
  current_year: string;
}

/** All supported merge tags with descriptions (shown in editor UI). */
export const MERGE_TAG_DEFINITIONS: { tag: string; description: string }[] = [
  { tag: "guest_name", description: "Guest's full name" },
  { tag: "guest_email", description: "Guest's email address" },
  { tag: "lodge_name", description: "Lodge name" },
  { tag: "lodge_phone", description: "Lodge phone number" },
  { tag: "lodge_email", description: "Lodge email address" },
  { tag: "lodge_location", description: "Lodge location" },
  { tag: "check_in", description: "Check-in date" },
  { tag: "check_out", description: "Check-out date" },
  { tag: "nights", description: "Number of nights" },
  { tag: "room_name", description: "Room / cabin name" },
  { tag: "package_name", description: "Package name" },
  { tag: "party_size", description: "Number of guests" },
  { tag: "total_amount", description: "Total booking amount" },
  { tag: "deposit_amount", description: "Deposit amount" },
  { tag: "balance_due", description: "Remaining balance" },
  { tag: "guide_name", description: "Assigned guide name(s)" },
  { tag: "portal_url", description: "Guest portal URL" },
  { tag: "payment_link", description: "Payment link" },
  { tag: "current_year", description: "Current year" },
];

/**
 * Replace all {{tag}} occurrences with values from context.
 * Unknown tags are left as-is.
 */
export function replaceMergeTags(
  template: string,
  context: Partial<MergeTagContext>,
): string {
  return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
    const value = context[key as keyof MergeTagContext];
    return value !== undefined ? value : match;
  });
}

/** Sample values used for template preview. */
export const SAMPLE_MERGE_CONTEXT: MergeTagContext = {
  guest_name: "Robert Traver",
  guest_email: "robert@example.com",
  lodge_name: "Madison River Lodge",
  lodge_phone: "(406) 555-0142",
  lodge_email: "info@madisonriverlodge.com",
  lodge_location: "Ennis, Montana",
  check_in: "Jun 15, 2026",
  check_out: "Jun 19, 2026",
  nights: "4",
  room_name: "Elk Creek Cabin",
  package_name: "All-Inclusive Float Package",
  party_size: "2",
  total_amount: "$4,800",
  deposit_amount: "$1,200",
  balance_due: "$3,600",
  guide_name: "Jake Morrison",
  portal_url: "https://upstream.app/portal/abc123",
  payment_link: "https://upstream.app/portal/abc123#payments",
  current_year: String(new Date().getFullYear()),
};

/**
 * Build a MergeTagContext from raw database objects.
 */
export function buildMergeTagContext(opts: {
  guest: { name: string; email: string | null };
  lodge: {
    name: string;
    phone: string | null;
    email: string | null;
    location: string;
  };
  booking: {
    check_in: string;
    check_out: string;
    party_size: number;
    total_amount: number;
    deposit_amount: number;
    balance_due: number;
    portal_token: string | null;
  };
  room?: { name: string } | null;
  packageName?: string | null;
  guideNames?: string[];
  baseUrl: string;
}): MergeTagContext {
  const cin = new Date(opts.booking.check_in + "T12:00:00");
  const cout = new Date(opts.booking.check_out + "T12:00:00");
  const nights = Math.round(
    (cout.getTime() - cin.getTime()) / (1000 * 60 * 60 * 24),
  );
  const fmt = (d: Date) =>
    d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  const fmtMoney = (n: number) => `$${n.toLocaleString("en-US")}`;

  const portalUrl = opts.booking.portal_token
    ? `${opts.baseUrl}/portal/${opts.booking.portal_token}`
    : "";

  return {
    guest_name: opts.guest.name,
    guest_email: opts.guest.email ?? "",
    lodge_name: opts.lodge.name,
    lodge_phone: opts.lodge.phone ?? "",
    lodge_email: opts.lodge.email ?? "",
    lodge_location: opts.lodge.location,
    check_in: fmt(cin),
    check_out: fmt(cout),
    nights: String(nights),
    room_name: opts.room?.name ?? "TBD",
    package_name: opts.packageName ?? "N/A",
    party_size: String(opts.booking.party_size),
    total_amount: fmtMoney(opts.booking.total_amount),
    deposit_amount: fmtMoney(opts.booking.deposit_amount),
    balance_due: fmtMoney(opts.booking.balance_due),
    guide_name: opts.guideNames?.length
      ? opts.guideNames.join(", ")
      : "TBD",
    portal_url: portalUrl,
    payment_link: portalUrl ? `${portalUrl}#payments` : "",
    current_year: String(new Date().getFullYear()),
  };
}
