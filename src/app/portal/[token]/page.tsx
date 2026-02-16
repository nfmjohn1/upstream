import { notFound } from "next/navigation";
import { getBookingByPortalToken } from "@/lib/queries/portal";
import { PortalShell } from "./_components/portal-shell";

interface PortalPageProps {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ payment?: string }>;
}

export default async function PortalPage({
  params,
  searchParams,
}: PortalPageProps) {
  const { token } = await params;
  const { payment } = await searchParams;

  const data = await getBookingByPortalToken(token);

  if (!data) {
    notFound();
  }

  return <PortalShell data={data} token={token} paymentStatus={payment} />;
}
