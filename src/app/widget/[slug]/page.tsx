import { notFound } from "next/navigation";
import { getLodgeBySlug } from "@/lib/queries/widget";
import { WidgetShell } from "./_components/widget-shell";

interface WidgetPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    booking?: string;
    payment?: string;
  }>;
}

export default async function WidgetPage({
  params,
  searchParams,
}: WidgetPageProps) {
  const { slug } = await params;
  const { booking, payment } = await searchParams;

  const lodge = await getLodgeBySlug(slug);

  if (!lodge) {
    notFound();
  }

  return (
    <WidgetShell
      lodge={lodge}
      slug={slug}
      bookingId={booking}
      paymentStatus={payment}
    />
  );
}
