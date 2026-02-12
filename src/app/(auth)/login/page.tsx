"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Logo } from "@/components/layout/logo";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AlertBanner } from "@/components/ui/alert-banner";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [magicLinkLoading, setMagicLinkLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    searchParams.get("error") === "auth_callback_error"
      ? "There was an issue signing you in. Please try again."
      : null,
  );
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    window.location.href = redirectTo;
  }

  async function handleMagicLink() {
    if (!email) {
      setError("Enter your email address first.");
      return;
    }
    setError(null);
    setMagicLinkLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/api/auth/callback?next=${redirectTo}`,
      },
    });

    if (error) {
      setError(error.message);
    } else {
      setSuccess("Check your email for a magic link.");
    }
    setMagicLinkLoading(false);
  }

  return (
    <div className="w-full max-w-sm">
      <Logo variant="dark" size="lg" className="mb-10" />

      <h1 className="font-display text-2xl font-bold text-text-primary">
        Welcome back
      </h1>
      <p className="mt-2 text-sm text-text-secondary">
        Sign in to your lodge management dashboard.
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

      <form onSubmit={handleSignIn} className="mt-8 space-y-5">
        <Input
          label="Email Address"
          type="email"
          placeholder="you@yourlodge.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          label="Password"
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-sm text-text-secondary">
            <input
              type="checkbox"
              className="rounded-[2px] border-river-rock/40 accent-aged-gold"
            />
            Remember me
          </label>
          <a
            href="#"
            className="small-caps text-xs text-aged-gold transition-colors hover:text-copper"
          >
            Forgot password?
          </a>
        </div>

        <Button className="w-full" size="lg" loading={loading}>
          Sign In
        </Button>
      </form>

      <div className="mt-6 flex items-center gap-4">
        <div className="h-px flex-1 bg-river-rock/20" />
        <span className="small-caps text-xs text-text-secondary">or</span>
        <div className="h-px flex-1 bg-river-rock/20" />
      </div>

      <Button
        variant="outline"
        className="mt-6 w-full"
        onClick={handleMagicLink}
        loading={magicLinkLoading}
      >
        Sign in with Magic Link
      </Button>

      <p className="mt-8 text-center text-sm text-text-secondary">
        Don&apos;t have an account?{" "}
        <a
          href="/signup"
          className="font-medium text-aged-gold transition-colors hover:text-copper"
        >
          Create your lodge
        </a>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen">
      {/* Left — Form */}
      <div className="flex flex-1 flex-col items-center justify-center px-8">
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>

      {/* Right — Hero Image / Branding */}
      <div className="hidden flex-1 items-center justify-center bg-midnight lg:flex">
        <div className="max-w-md px-12 text-center">
          <Logo variant="light" size="lg" className="mx-auto mb-8 justify-center" />
          <p className="font-display text-xl leading-relaxed text-text-on-dark/80">
            &ldquo;The finest lodges deserve the finest tools.&rdquo;
          </p>
          <div className="mx-auto mt-6 h-px w-16 bg-aged-gold/40" />
          <p className="small-caps mt-6 text-xs tracking-widest text-river-rock">
            Purpose-built for fly fishing lodges
          </p>
        </div>
      </div>
    </div>
  );
}
