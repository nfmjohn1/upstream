import type { SupabaseClient } from "@supabase/supabase-js";

export interface InvoiceListItem {
  id: string;
  number: string;
  amount: number;
  sent_at: string | null;
  paid_at: string | null;
  created_at: string;
}

/** Get all invoices for a booking (most recent first). */
export async function getInvoicesByBooking(
  supabase: SupabaseClient,
  bookingId: string,
): Promise<InvoiceListItem[]> {
  const { data, error } = await supabase
    .from("invoices")
    .select("id, number, amount, sent_at, paid_at, created_at")
    .eq("booking_id", bookingId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("getInvoicesByBooking:", error.message);
    return [];
  }

  return (data ?? []).map((row: any) => ({
    id: row.id,
    number: row.number,
    amount: Number(row.amount),
    sent_at: row.sent_at,
    paid_at: row.paid_at,
    created_at: row.created_at,
  }));
}

/** Get the next invoice number for a lodge (INV-0001, INV-0002, ...). */
export async function getNextInvoiceNumber(
  supabase: SupabaseClient,
  lodgeId: string,
): Promise<string> {
  const { data } = await supabase
    .from("invoices")
    .select("number")
    .eq("lodge_id", lodgeId)
    .order("created_at", { ascending: false })
    .limit(1);

  if (!data || data.length === 0) return "INV-0001";

  const lastNumber = data[0].number as string;
  const match = lastNumber.match(/INV-(\d+)/);
  if (!match) return "INV-0001";

  const next = parseInt(match[1], 10) + 1;
  return `INV-${String(next).padStart(4, "0")}`;
}
