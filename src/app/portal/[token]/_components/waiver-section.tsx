"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { ScrollReveal } from "@/components/landing/scroll-reveal";
import { SignaturePad } from "./signature-pad";
import { submitWaiver } from "@/lib/actions/portal";
import type { GuestDocument } from "@/types/database";

interface WaiverSectionProps {
  token: string;
  lodgeName: string;
  bookingId: string;
  signed: boolean;
  onSigned: (doc: GuestDocument) => void;
}

export function WaiverSection({
  token,
  lodgeName,
  bookingId,
  signed,
  onSigned,
}: WaiverSectionProps) {
  const [submitting, setSubmitting] = useState(false);
  const [isSigned, setIsSigned] = useState(signed);
  const [error, setError] = useState<string | null>(null);

  const handleSignature = async (dataUrl: string) => {
    setSubmitting(true);
    setError(null);

    const result = await submitWaiver(token, dataUrl);

    if (result.success && result.document) {
      setIsSigned(true);
      onSigned(result.document);
    } else {
      setError(result.error ?? "Failed to submit waiver");
    }

    setSubmitting(false);
  };

  return (
    <div className="mx-auto max-w-4xl px-6">
      <ScrollReveal>
        <p className="small-caps text-sm tracking-widest text-aged-gold">
          Liability Waiver
        </p>
        <h2 className="mt-4 font-display text-2xl font-bold text-text-primary sm:text-3xl">
          Waiver & Release
        </h2>
      </ScrollReveal>

      {isSigned ? (
        <ScrollReveal delay={100}>
          <div className="mt-10 flex flex-col items-center rounded-sm border border-success/20 bg-success/5 px-6 py-10 text-center">
            <CheckCircle2
              className="h-10 w-10 text-success"
              strokeWidth={1.5}
            />
            <p className="mt-4 font-display text-lg font-bold text-text-primary">
              Waiver Signed
            </p>
            <p className="mt-2 font-body text-sm text-text-secondary">
              Thank you for signing the liability waiver. A copy has been saved
              to your records.
            </p>
          </div>
        </ScrollReveal>
      ) : (
        <>
          {/* Waiver text */}
          <ScrollReveal delay={100}>
            <div className="mt-10 max-h-64 overflow-y-auto rounded-sm border border-river-rock/15 bg-white/50 p-6 sm:p-8">
              <h3 className="font-display text-base font-bold text-text-primary">
                Assumption of Risk, Waiver of Liability & Indemnity Agreement
              </h3>
              <div className="mt-4 space-y-3 font-body text-sm leading-relaxed text-text-secondary">
                <p>
                  I, the undersigned, acknowledge that I am voluntarily
                  participating in guided fly fishing activities arranged by{" "}
                  <strong className="text-text-primary">{lodgeName}</strong>.
                </p>
                <p>
                  I understand that fly fishing and related outdoor recreational
                  activities involve inherent risks including but not limited to:
                  exposure to weather conditions, uneven terrain, water hazards,
                  wildlife encounters, and the use of hooks and other fishing
                  equipment.
                </p>
                <p>
                  I voluntarily assume all risks of injury, illness, or death
                  that may result from my participation, whether caused by the
                  negligence of the released parties or otherwise.
                </p>
                <p>
                  I hereby release, waive, discharge, and covenant not to sue{" "}
                  {lodgeName}, its owners, operators, employees, guides, and
                  agents from any and all liability, claims, demands, or causes
                  of action arising from my participation.
                </p>
                <p>
                  I agree to indemnify and hold harmless the released parties
                  from any claims brought by third parties as a result of my
                  participation.
                </p>
                <p>
                  I confirm that I have read this agreement, understand its
                  terms, and sign it voluntarily.
                </p>
              </div>
            </div>
          </ScrollReveal>

          {/* Signature pad */}
          <ScrollReveal delay={200}>
            <div className="mt-8">
              <p className="mb-4 small-caps text-xs tracking-widest text-text-secondary">
                Your Signature
              </p>
              <SignaturePad
                onSignature={handleSignature}
                disabled={submitting}
              />
              {error && (
                <p className="mt-3 font-body text-sm text-danger">{error}</p>
              )}
              {submitting && (
                <p className="mt-3 font-body text-sm text-text-secondary">
                  Submitting your signature...
                </p>
              )}
              <p className="mt-4 font-body text-xs text-text-secondary/60">
                By signing above, you agree to the terms of the liability waiver.
                Your signature will be recorded with a legal timestamp.
              </p>
            </div>
          </ScrollReveal>
        </>
      )}
    </div>
  );
}
