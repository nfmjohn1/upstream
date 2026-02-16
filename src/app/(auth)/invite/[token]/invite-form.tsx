"use client";

import { useState } from "react";
import { Logo } from "@/components/layout/logo";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AlertBanner } from "@/components/ui/alert-banner";
import { createClient } from "@/lib/supabase/client";
import type { UserRole } from "@/types/database";

const ROLE_LABELS: Record<UserRole, string> = {
  owner: "Owner",
  manager: "Manager",
  front_desk: "Front Desk",
  guide: "Guide",
  kitchen: "Kitchen",
};

interface Props {
  email: string;
  lodgeName: string;
  role: UserRole;
}

export function InviteForm({ email, lodgeName, role }: Props) {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      setLoading(false);
      return;
    }

    const supabase = createClient();

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name },
        emailRedirectTo: `${window.location.origin}/api/auth/callback`,
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    // If email confirmation required
    if (data.user && !data.session) {
      setSuccess("Account created! Check your email to confirm, then sign in.");
      setLoading(false);
      return;
    }

    // Auto-confirmed → go straight to dashboard
    window.location.href = "/dashboard";
  }

  return (
    <div className="flex min-h-screen">
      {/* Left — Form */}
      <div className="flex flex-1 flex-col items-center justify-center px-8">
        <div className="w-full max-w-sm">
          <Logo variant="dark" size="lg" className="mb-10" />

          <h1 className="font-display text-2xl font-bold text-text-primary">
            Join {lodgeName}
          </h1>
          <p className="mt-2 text-sm text-text-secondary">
            You&apos;ve been invited as{" "}
            <span className="font-medium text-aged-gold">
              {ROLE_LABELS[role]}
            </span>
            . Create your account to get started.
          </p>

          {error && (
            <AlertBanner variant="danger" className="mt-6">
              {error}
            </AlertBanner>
          )}

          {success && (
            <AlertBanner variant="success" className="mt-6">
              {success}
            </AlertBanner>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <Input
              label="Email Address"
              type="email"
              value={email}
              disabled
              className="opacity-60"
            />
            <Input
              label="Your Name"
              type="text"
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              label="Password"
              type="password"
              placeholder="Create a password"
              hint="At least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <Button className="w-full" size="lg" loading={loading}>
              Create Account
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-text-secondary">
            Already have an account?{" "}
            <a
              href="/login"
              className="font-medium text-aged-gold transition-colors hover:text-copper"
            >
              Sign in
            </a>
          </p>
        </div>
      </div>

      {/* Right — Hero */}
      <div className="hidden flex-1 items-center justify-center bg-midnight lg:flex">
        <div className="max-w-md px-12 text-center">
          <Logo
            variant="light"
            size="lg"
            className="mx-auto mb-8 justify-center"
          />
          <p className="font-display text-xl leading-relaxed text-text-on-dark/80">
            &ldquo;Built by people who understand fly fishing lodges.&rdquo;
          </p>
          <div className="mx-auto mt-6 h-px w-16 bg-aged-gold/40" />
          <p className="small-caps mt-6 text-xs tracking-widest text-river-rock">
            Bookings &middot; Guides &middot; Guests &middot; Operations
          </p>
        </div>
      </div>
    </div>
  );
}
