"use client";

import { useState, useCallback, useEffect } from "react";
import type { PortalData } from "@/lib/queries/portal";
import type { GuestDocument } from "@/types/database";
import type { PortalPayment } from "@/lib/queries/portal";
import { PortalHeader } from "./portal-header";
import { PortalNav } from "./portal-nav";
import { ProgressChecklist } from "./progress-checklist";
import { BookingDetailsSection } from "./booking-details-section";
import { GuideSection } from "./guide-section";
import { PaymentSection } from "./payment-section";
import { WaiverSection } from "./waiver-section";
import { QuestionnaireSection } from "./questionnaire-section";
import { DocumentUploadSection } from "./document-upload-section";
import { TripPacketSection } from "./trip-packet-section";
import { WeatherSection } from "./weather-section";
import { PortalFooter } from "./portal-footer";

interface PortalShellProps {
  data: PortalData;
  token: string;
  paymentStatus?: string;
}

export function PortalShell({ data, token, paymentStatus }: PortalShellProps) {
  const { booking, guest, lodge, guides, guideAssignments } = data;
  const [documents, setDocuments] = useState<GuestDocument[]>(data.documents);
  const [payments, setPayments] = useState<PortalPayment[]>(data.payments);
  const [questionnaireCompleted, setQuestionnaireCompleted] = useState(
    !!(guest.skill_level || guest.dietary || guest.allergies || guest.gear_needs),
  );

  // Derive completion state
  const hasWaiver = documents.some(
    (d) => d.type === "waiver" && d.booking_id === booking.id,
  );
  const hasDocuments = documents.some((d) => d.type !== "waiver");
  const paymentComplete = booking.balance_due <= 0;

  const completionState = {
    waiver: hasWaiver,
    questionnaire: questionnaireCompleted,
    documents: hasDocuments,
    payment: paymentComplete,
  };

  // Callbacks for child components to update state
  const onDocumentAdded = useCallback((doc: GuestDocument) => {
    setDocuments((prev) => [doc, ...prev]);
  }, []);

  const onQuestionnaireCompleted = useCallback(() => {
    setQuestionnaireCompleted(true);
  }, []);

  // Handle payment success return from Stripe
  useEffect(() => {
    if (paymentStatus === "success") {
      // Stripe webhook will have processed the payment — reload to get fresh data
      const timer = setTimeout(() => {
        window.location.replace(window.location.pathname);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [paymentStatus]);

  const hasStripe = !!lodge.stripe_account_id;

  // Portal accent color override
  const accentStyle = lodge.accent_color
    ? ({ "--portal-accent": lodge.accent_color } as React.CSSProperties)
    : undefined;

  return (
    <div className="min-h-screen bg-parchment" style={accentStyle}>
      <PortalHeader data={data} />

      <PortalNav completion={completionState} />

      {/* Payment success banner */}
      {paymentStatus === "success" && (
        <div className="border-b border-success/20 bg-success/10 px-6 py-4 text-center">
          <p className="font-body text-sm text-success">
            Payment received successfully! Refreshing your portal...
          </p>
        </div>
      )}

      {/* Progress checklist — desktop sidebar */}
      <div className="relative mx-auto max-w-6xl">
        <div className="hidden xl:block xl:fixed xl:right-8 xl:top-1/3">
          <ProgressChecklist completion={completionState} />
        </div>
      </div>

      {/* Main content sections */}
      <main>
        {/* Section 1: Booking Details */}
        <section id="details" className="py-16 md:py-24">
          <BookingDetailsSection booking={booking} lodge={lodge} />
        </section>

        {/* Section 2: Your Guides */}
        {guides.length > 0 && (
          <section
            id="guides"
            className="border-y border-river-rock/15 bg-linen py-16 md:py-24"
          >
            <GuideSection
              guides={guides}
              assignments={guideAssignments}
            />
          </section>
        )}

        {/* Section 3: Payments */}
        <section id="payments" className="py-16 md:py-24">
          <PaymentSection
            booking={booking}
            payments={payments}
            hasStripe={hasStripe}
            token={token}
          />
        </section>

        {/* Section 4: Waiver */}
        <section
          id="waiver"
          className="border-y border-river-rock/15 bg-linen py-16 md:py-24"
        >
          <WaiverSection
            token={token}
            lodgeName={lodge.name}
            bookingId={booking.id}
            signed={hasWaiver}
            onSigned={onDocumentAdded}
          />
        </section>

        {/* Section 5: Pre-Trip Questionnaire */}
        <section id="questionnaire" className="py-16 md:py-24">
          <QuestionnaireSection
            token={token}
            guest={guest}
            completed={questionnaireCompleted}
            onCompleted={onQuestionnaireCompleted}
          />
        </section>

        {/* Section 6: Documents */}
        <section
          id="documents"
          className="border-y border-river-rock/15 bg-linen py-16 md:py-24"
        >
          <DocumentUploadSection
            token={token}
            documents={documents.filter((d) => d.type !== "waiver")}
            onDocumentAdded={onDocumentAdded}
          />
        </section>

        {/* Section 7: Trip Packet */}
        <section id="trip-packet" className="py-16 md:py-24">
          <TripPacketSection data={data} />
        </section>

        {/* Section 8: Weather */}
        <section
          id="weather"
          className="border-y border-river-rock/15 bg-linen py-16 md:py-24"
        >
          <WeatherSection location={lodge.location} />
        </section>
      </main>

      <PortalFooter lodge={lodge} />
    </div>
  );
}
