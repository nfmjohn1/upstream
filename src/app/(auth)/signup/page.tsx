"use client";

import { useState } from "react";
import { Logo } from "@/components/layout/logo";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AlertBanner } from "@/components/ui/alert-banner";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [lodgeName, setLodgeName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSignUp(e: React.FormEvent) {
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
        data: {
          name,
          lodge_name: lodgeName,
        },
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

    // If auto-confirmed, redirect to onboarding wizard
    window.location.href = "/onboarding";
  }

  return (
    <div className="flex min-h-screen">
      {/* Left — Form */}
      <div className="flex flex-1 flex-col items-center justify-center px-8">
        <div className="w-full max-w-sm">
          <Logo variant="dark" size="lg" className="mb-10" />

          <h1 className="font-display text-2xl font-bold text-text-primary">
            Create Your Lodge
          </h1>
          <p className="mt-2 text-sm text-text-secondary">
            Get started with Upstream in minutes. No credit card required.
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

          <form onSubmit={handleSignUp} className="mt-8 space-y-5">
            <Input
              label="Your Name"
              type="text"
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              label="Lodge Name"
              type="text"
              placeholder="Madison River Lodge"
              value={lodgeName}
              onChange={(e) => setLodgeName(e.target.value)}
              required
            />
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

          <p className="mt-6 text-center text-xs text-text-secondary">
            By creating an account, you agree to our{" "}
            <a href="#" className="text-aged-gold hover:text-copper">
              Terms of Service
            </a>{" "}
            and{" "}
            <a href="#" className="text-aged-gold hover:text-copper">
              Privacy Policy
            </a>
            .
          </p>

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
          <Logo variant="light" size="lg" className="mx-auto mb-8 justify-center" />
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
