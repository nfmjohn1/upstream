"use client";

import Link from "next/link";
import { ArrowLeft, User, MapPin, Phone, Mail, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { BookingStatusBadge, BOOKING_STATUS_CONFIG } from "./status-badge";
import { BookingDetailActions } from "./booking-detail-actions";
import { PaymentActions } from "./payment-actions";
import {
  GuideAssignmentActions,
  GuideAssignmentDeleteButton,
} from "./guide-assignment-actions";
import { PortalLinkButton } from "./portal-link-button";
import { EmailHistoryCard } from "./email-history-card";
import { PriceBreakdownPanel } from "./price-breakdown-panel";
import { InvoiceActions } from "./invoice-actions";
import type { BookingDetail } from "@/lib/queries/bookings";
import type { EmailLogListItem, EmailTemplateListItem } from "@/lib/queries/email";
import type { InvoiceListItem } from "@/lib/queries/invoices";

function formatDate(dateStr: string): string {
  return new Date(dateStr + "T12:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatDateRange(checkIn: string, checkOut: string): string {
  const cin = new Date(checkIn + "T12:00:00");
  const cout = new Date(checkOut + "T12:00:00");
  const month = cin.toLocaleDateString("en-US", { month: "short" });
  if (cin.getMonth() === cout.getMonth()) {
    return `${month} ${cin.getDate()}–${cout.getDate()}, ${cin.getFullYear()}`;
  }
  const month2 = cout.toLocaleDateString("en-US", { month: "short" });
  return `${month} ${cin.getDate()} – ${month2} ${cout.getDate()}, ${cout.getFullYear()}`;
}

function getNights(checkIn: string, checkOut: string): number {
  const cin = new Date(checkIn + "T12:00:00");
  const cout = new Date(checkOut + "T12:00:00");
  return Math.round((cout.getTime() - cin.getTime()) / (1000 * 60 * 60 * 24));
}

function formatTimestamp(ts: string): string {
  return new Date(ts).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

interface BookingDetailShellProps {
  booking: BookingDetail;
  hasStripe?: boolean;
  guides?: { id: string; name: string }[];
  waters?: { id: string; name: string }[];
  boats?: { id: string; name: string }[];
  tripTypes?: { id: string; name: string }[];
  emailLogs?: EmailLogListItem[];
  emailTemplates?: EmailTemplateListItem[];
  invoices?: InvoiceListItem[];
  lodgeName?: string;
  lodgeLocation?: string;
}

export function BookingDetailShell({
  booking,
  hasStripe = false,
  guides = [],
  waters = [],
  boats = [],
  tripTypes = [],
  emailLogs = [],
  emailTemplates = [],
  invoices = [],
  lodgeName = "",
  lodgeLocation = "",
}: BookingDetailShellProps) {
  const nights = getNights(booking.check_in, booking.check_out);

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <Link href="/bookings">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-1 h-4 w-4" strokeWidth={1.5} />
            Bookings
          </Button>
        </Link>
      </div>

      <PageHeader
        title={booking.guest.name}
        subtitle={formatDateRange(booking.check_in, booking.check_out)}
        actions={
          <BookingDetailActions
            bookingId={booking.id}
            status={booking.status}
            guestName={booking.guest.name}
          />
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Guest Info */}
          <Card>
            <CardHeader>
              <CardTitle>Guest Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-[2px] bg-aged-gold/10">
                    <User className="h-5 w-5 text-aged-gold" strokeWidth={1.5} />
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="font-medium text-text-primary">
                      {booking.guest.name}
                    </p>
                    {booking.guest.email && (
                      <p className="flex items-center gap-1.5 text-sm text-text-secondary">
                        <Mail className="h-3.5 w-3.5" strokeWidth={1.5} />
                        {booking.guest.email}
                      </p>
                    )}
                    {booking.guest.phone && (
                      <p className="flex items-center gap-1.5 text-sm text-text-secondary">
                        <Phone className="h-3.5 w-3.5" strokeWidth={1.5} />
                        {booking.guest.phone}
                      </p>
                    )}
                  </div>
                </div>

                {(booking.guest.skill_level ||
                  booking.guest.dietary ||
                  booking.guest.allergies ||
                  booking.guest.gear_needs) && (
                  <div className="grid grid-cols-2 gap-4 border-t border-river-rock/10 pt-4">
                    {booking.guest.skill_level && (
                      <div>
                        <span className="small-caps block text-xs text-text-secondary">
                          Skill Level
                        </span>
                        <span className="text-sm capitalize text-text-primary">
                          {booking.guest.skill_level}
                        </span>
                      </div>
                    )}
                    {booking.guest.dietary && (
                      <div>
                        <span className="small-caps block text-xs text-text-secondary">
                          Dietary
                        </span>
                        <span className="text-sm text-text-primary">
                          {booking.guest.dietary}
                        </span>
                      </div>
                    )}
                    {booking.guest.allergies && (
                      <div>
                        <span className="small-caps block text-xs text-text-secondary">
                          Allergies
                        </span>
                        <span className="flex items-center gap-1 text-sm text-danger">
                          <AlertTriangle className="h-3 w-3" strokeWidth={1.5} />
                          {booking.guest.allergies}
                        </span>
                      </div>
                    )}
                    {booking.guest.gear_needs && (
                      <div>
                        <span className="small-caps block text-xs text-text-secondary">
                          Gear Needs
                        </span>
                        <span className="text-sm text-text-primary">
                          {booking.guest.gear_needs}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {booking.guest.tags.length > 0 && (
                  <div className="border-t border-river-rock/10 pt-4">
                    <div className="flex flex-wrap gap-2">
                      {booking.guest.tags.map((tag) => (
                        <Badge key={tag} variant="gold">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Stay Details */}
          <Card>
            <CardHeader>
              <CardTitle>Stay Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  <div>
                    <span className="small-caps block text-xs text-text-secondary">
                      Room
                    </span>
                    {booking.room ? (
                      <Link
                        href={`/rooms/${booking.room.id}`}
                        className="text-sm font-medium text-aged-gold hover:underline"
                      >
                        {booking.room.name}
                      </Link>
                    ) : (
                      <span className="text-sm text-text-secondary">
                        Unassigned
                      </span>
                    )}
                  </div>
                  {booking.package && (
                    <div>
                      <span className="small-caps block text-xs text-text-secondary">
                        Package
                      </span>
                      <span className="text-sm text-text-primary">
                        {booking.package.name}
                      </span>
                    </div>
                  )}
                  <div>
                    <span className="small-caps block text-xs text-text-secondary">
                      Source
                    </span>
                    <span className="text-sm capitalize text-text-primary">
                      {booking.source ?? "—"}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-river-rock/10 pt-4 sm:grid-cols-4">
                  <div>
                    <span className="small-caps block text-xs text-text-secondary">
                      Check-in
                    </span>
                    <span className="font-mono-upstream text-sm text-text-primary">
                      {formatDate(booking.check_in)}
                    </span>
                  </div>
                  <div>
                    <span className="small-caps block text-xs text-text-secondary">
                      Check-out
                    </span>
                    <span className="font-mono-upstream text-sm text-text-primary">
                      {formatDate(booking.check_out)}
                    </span>
                  </div>
                  <div>
                    <span className="small-caps block text-xs text-text-secondary">
                      Nights
                    </span>
                    <span className="font-mono-upstream text-sm text-text-primary">
                      {nights}
                    </span>
                  </div>
                  <div>
                    <span className="small-caps block text-xs text-text-secondary">
                      Party Size
                    </span>
                    <span className="font-mono-upstream text-sm text-text-primary">
                      {booking.party_size}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Guide Assignments */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CardTitle>Guide Assignments</CardTitle>
                  <Badge variant="gold">{booking.guideAssignments.length}</Badge>
                </div>
                <GuideAssignmentActions
                  bookingId={booking.id}
                  checkIn={booking.check_in}
                  checkOut={booking.check_out}
                  guideAssignments={booking.guideAssignments}
                  waters={waters}
                  boats={boats}
                  tripTypes={tripTypes}
                  guides={guides}
                />
              </div>
            </CardHeader>
            <CardContent>
              {booking.guideAssignments.length === 0 ? (
                <p className="py-4 text-center text-sm text-text-secondary">
                  No guide assignments for this booking
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Guide</TableHead>
                      <TableHead>Water</TableHead>
                      <TableHead>Boat</TableHead>
                      <TableHead className="w-10">{""}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {booking.guideAssignments.map((ga) => (
                      <TableRow key={ga.id}>
                        <TableCell mono>
                          {formatDate(ga.date)}
                        </TableCell>
                        <TableCell>
                          <span className="font-medium">{ga.guide_name}</span>
                        </TableCell>
                        <TableCell>
                          {ga.water_name ? (
                            <span className="flex items-center gap-1 text-sm">
                              <MapPin className="h-3 w-3 text-text-secondary" strokeWidth={1.5} />
                              {ga.water_name}
                            </span>
                          ) : (
                            <span className="text-sm text-text-secondary">TBD</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">
                            {ga.boat_name ?? "—"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <GuideAssignmentDeleteButton assignmentId={ga.id} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          {/* Payment History */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CardTitle>Payment History</CardTitle>
                  <Badge variant="gold">{booking.payments.length}</Badge>
                </div>
                <PaymentActions
                  bookingId={booking.id}
                  balanceDue={booking.balance_due}
                  depositAmount={booking.deposit_amount}
                  payments={booking.payments}
                  hasStripe={hasStripe}
                />
              </div>
            </CardHeader>
            <CardContent>
              {booking.payments.length === 0 ? (
                <p className="py-4 text-center text-sm text-text-secondary">
                  No payments recorded
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead align="right">Amount</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {booking.payments.map((payment) => (
                      <TableRow key={payment.id}>
                        <TableCell mono>
                          {formatTimestamp(payment.created_at)}
                        </TableCell>
                        <TableCell>
                          <span className="text-sm capitalize">
                            {payment.type}
                          </span>
                        </TableCell>
                        <TableCell align="right" mono>
                          {payment.type === "refund" ? "−" : ""}$
                          {payment.amount.toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              payment.status === "completed"
                                ? "success"
                                : payment.status === "failed"
                                  ? "danger"
                                  : payment.status === "refunded"
                                    ? "warning"
                                    : "default"
                            }
                          >
                            {payment.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Status */}
          <Card>
            <CardHeader>
              <CardTitle>Status</CardTitle>
            </CardHeader>
            <CardContent>
              <BookingStatusBadge status={booking.status} />
            </CardContent>
          </Card>

          {/* Guest Portal */}
          <PortalLinkButton
            bookingId={booking.id}
            portalToken={booking.portal_token}
          />

          {/* Communications */}
          <EmailHistoryCard
            bookingId={booking.id}
            guestEmail={booking.guest.email}
            emailLogs={emailLogs}
            emailTemplates={emailTemplates}
          />

          {/* Financial Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Financial Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Total
                  </span>
                  <span className="font-mono-upstream text-xl font-semibold text-text-primary">
                    ${booking.total_amount.toLocaleString()}
                  </span>
                </div>
                <div className="h-px bg-river-rock/10" />
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Deposit
                  </span>
                  <span className="font-mono-upstream font-semibold text-text-primary">
                    ${booking.deposit_amount.toLocaleString()}
                  </span>
                </div>
                <div className="h-px bg-river-rock/10" />
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Balance Due
                  </span>
                  <span
                    className={`font-mono-upstream text-lg font-semibold ${
                      booking.balance_due > 0 ? "text-danger" : "text-success"
                    }`}
                  >
                    {booking.balance_due > 0
                      ? `$${booking.balance_due.toLocaleString()}`
                      : "Paid"}
                  </span>
                </div>

                {/* Price Breakdown */}
                {booking.pricing_snapshot && (
                  <PriceBreakdownPanel snapshot={booking.pricing_snapshot} />
                )}

                {/* Invoice */}
                <InvoiceActions
                  booking={booking}
                  lodgeName={lodgeName}
                  lodgeLocation={lodgeLocation}
                  invoices={invoices}
                />
              </div>
            </CardContent>
          </Card>

          {/* Notes */}
          <Card>
            <CardHeader>
              <CardTitle>Notes</CardTitle>
            </CardHeader>
            <CardContent>
              {booking.notes ? (
                <p className="whitespace-pre-wrap text-sm text-text-primary">
                  {booking.notes}
                </p>
              ) : (
                <p className="text-sm text-text-secondary">No notes</p>
              )}
            </CardContent>
          </Card>

          {/* Booking Meta */}
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Created
                  </span>
                  <span className="font-mono-upstream text-sm text-text-secondary">
                    {formatTimestamp(booking.created_at)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Updated
                  </span>
                  <span className="font-mono-upstream text-sm text-text-secondary">
                    {formatTimestamp(booking.updated_at)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
