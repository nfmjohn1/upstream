import Link from "next/link";

export default function PortalNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-parchment px-6">
      <div className="mx-auto max-w-md text-center">
        {/* Decorative line */}
        <div className="mx-auto mb-8 h-px w-16 bg-aged-gold" />

        <p className="small-caps text-sm tracking-widest text-aged-gold">
          Portal
        </p>

        <h1 className="mt-4 font-display text-3xl font-bold text-text-primary sm:text-4xl">
          Trip Not Found
        </h1>

        <p className="mt-6 font-body text-text-secondary leading-relaxed">
          This portal link may have expired or the booking may no longer be
          active. Please contact your lodge directly if you believe this is an
          error.
        </p>

        {/* Decorative line */}
        <div className="mx-auto mt-8 h-px w-16 bg-river-rock/30" />

        <Link
          href="/"
          className="mt-8 inline-block small-caps text-sm tracking-widest text-aged-gold transition-colors hover:text-copper"
        >
          Return to Upstream
        </Link>
      </div>
    </div>
  );
}
