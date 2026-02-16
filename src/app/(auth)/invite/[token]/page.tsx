import { createAdminClient } from "@/lib/supabase/server";
import { InviteForm } from "./invite-form";

interface Props {
  params: Promise<{ token: string }>;
}

export default async function InvitePage({ params }: Props) {
  const { token } = await params;
  const admin = createAdminClient();

  const { data: invitation } = await admin
    .from("staff_invitations")
    .select("id, email, role, expires_at, accepted_at, lodge:lodges(name)")
    .eq("token", token)
    .single();

  // Invalid token
  if (!invitation) {
    return <InviteError message="This invitation link is invalid." />;
  }

  // Already accepted
  if (invitation.accepted_at) {
    return (
      <InviteError message="This invitation has already been accepted. Sign in to access your dashboard.">
        <a
          href="/login"
          className="mt-4 inline-block font-medium text-aged-gold transition-colors hover:text-copper"
        >
          Go to Sign In
        </a>
      </InviteError>
    );
  }

  // Expired
  if (new Date(invitation.expires_at) < new Date()) {
    return (
      <InviteError message="This invitation has expired. Please ask your lodge owner to send a new one." />
    );
  }

  const lodge = invitation.lodge as unknown as { name: string };

  return <InviteForm email={invitation.email} lodgeName={lodge.name} role={invitation.role} />;
}

function InviteError({
  message,
  children,
}: {
  message: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-parchment px-4">
      <div className="w-full max-w-sm text-center">
        <h1 className="font-display text-2xl font-bold text-text-primary">
          Invitation Issue
        </h1>
        <p className="mt-4 text-sm text-text-secondary">{message}</p>
        {children}
        <p className="mt-6 text-sm text-text-secondary">
          Need an account?{" "}
          <a
            href="/signup"
            className="font-medium text-aged-gold transition-colors hover:text-copper"
          >
            Create your lodge
          </a>
        </p>
      </div>
    </div>
  );
}
