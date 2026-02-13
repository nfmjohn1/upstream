import { Logo } from "@/components/layout/logo";

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-parchment">
      <header className="border-b border-river-rock/20 bg-linen px-6 py-4">
        <Logo variant="dark" size="md" />
      </header>
      <main className="mx-auto max-w-3xl px-6 py-12">{children}</main>
    </div>
  );
}
