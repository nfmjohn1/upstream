import { redirect } from "next/navigation";
import Link from "next/link";
import {
  BedDouble,
  CalendarDays,
  DollarSign,
  TrendingUp,
  ArrowRight,
  MapPin,
  UserCircle,
  UserPlus,
  Banknote,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getDashboardData } from "@/lib/queries/dashboard";
import { runNotificationChecks } from "@/lib/actions/notification-checks";
import type { BookingStatus } from "@/types/database";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";

const statusBadge: Record<BookingStatus, "warning" | "success" | "info" | "default" | "danger"> = {
  inquiry: "warning",
  confirmed: "success",
  checked_in: "info",
  checked_out: "default",
  completed: "default",
  cancelled: "danger",
};

function formatDateRange(checkIn: string, checkOut: string): string {
  const cin = new Date(checkIn + "T12:00:00");
  const cout = new Date(checkOut + "T12:00:00");
  const month = cin.toLocaleDateString("en-US", { month: "short" });
  if (cin.getMonth() === cout.getMonth()) {
    return `${month} ${cin.getDate()}–${cout.getDate()}`;
  }
  const month2 = cout.toLocaleDateString("en-US", { month: "short" });
  return `${month} ${cin.getDate()} – ${month2} ${cout.getDate()}`;
}

function formatBookingId(id: string): string {
  return id.slice(0, 8).toUpperCase();
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("users")
    .select("lodge_id")
    .eq("id", user.id)
    .single();

  if (!profile?.lodge_id) redirect("/onboarding");

  const [dashboardData] = await Promise.all([
    getDashboardData(supabase, profile.lodge_id),
    // Fire-and-forget: check for time-based notifications (waiver, overdue)
    runNotificationChecks().catch(() => {}),
  ]);

  const {
    arrivals,
    departures,
    guideAssignments,
    stats,
    recentBookings,
    seasonSnapshot,
    weeklyOccupancy,
  } = dashboardData;

  const today = new Date();
  const formattedDate = today.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        subtitle={formattedDate}
        actions={
          <div className="flex items-center gap-3">
            <Link href="/bookings/calendar">
              <Button variant="outline" size="sm">
                <CalendarDays className="mr-2 h-4 w-4" strokeWidth={1.5} />
                Calendar
              </Button>
            </Link>
            <Link href="/guests?action=new">
              <Button variant="outline" size="sm">
                <UserPlus className="mr-2 h-4 w-4" strokeWidth={1.5} />
                Add Guest
              </Button>
            </Link>
            <Link href="/bookings/new">
              <Button>
                <CalendarDays className="mr-2 h-4 w-4" strokeWidth={1.5} />
                New Booking
              </Button>
            </Link>
          </div>
        }
      />

      {/* Stats Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Occupancy"
          value={`${stats.occupancyRate}%`}
          change={`${stats.guestsInHouse} guests in-house`}
          changeType="neutral"
          icon={BedDouble}
        />
        <StatCard
          label="Revenue This Month"
          value={`$${stats.revenueThisMonth.toLocaleString()}`}
          changeType="neutral"
          icon={DollarSign}
        />
        <StatCard
          label="Upcoming Bookings"
          value={stats.upcomingBookingsCount}
          change="Next 30 days"
          changeType="neutral"
          icon={CalendarDays}
        />
        <StatCard
          label="Outstanding Balances"
          value={`$${stats.outstandingBalances.toLocaleString()}`}
          change={`${stats.arrivalsToday} arriving today`}
          changeType="neutral"
          icon={Banknote}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Today's Activity — spans 2 cols */}
        <div className="space-y-6 lg:col-span-2">
          {/* Arrivals */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Today&apos;s Arrivals</CardTitle>
                <Badge variant="gold">
                  {arrivals.length} {arrivals.length === 1 ? "guest" : "guests"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {arrivals.length === 0 ? (
                <p className="py-4 text-center text-sm text-text-secondary">
                  No arrivals today
                </p>
              ) : (
                <div className="divide-y divide-river-rock/10">
                  {arrivals.map((arrival) => (
                    <div
                      key={arrival.id}
                      className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar name={arrival.guest_name} size="sm" />
                        <div>
                          <p className="font-medium text-text-primary">
                            {arrival.guest_name}
                          </p>
                          <p className="text-xs text-text-secondary">
                            {arrival.room_name} &middot; Party of{" "}
                            {arrival.party_size}
                          </p>
                        </div>
                      </div>
                      <Badge variant="success">Arriving</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Departures */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Today&apos;s Departures</CardTitle>
                <Badge>
                  {departures.length}{" "}
                  {departures.length === 1 ? "guest" : "guests"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {departures.length === 0 ? (
                <p className="py-4 text-center text-sm text-text-secondary">
                  No departures today
                </p>
              ) : (
                <div className="divide-y divide-river-rock/10">
                  {departures.map((departure) => (
                    <div
                      key={departure.id}
                      className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar name={departure.guest_name} size="sm" />
                        <div>
                          <p className="font-medium text-text-primary">
                            {departure.guest_name}
                          </p>
                          <p className="text-xs text-text-secondary">
                            {departure.room_name} &middot; Party of{" "}
                            {departure.party_size}
                          </p>
                        </div>
                      </div>
                      <Badge variant="info">Checking Out</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Guide Assignments */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Today&apos;s Guide Assignments</CardTitle>
                <Badge variant="success">
                  {guideAssignments.length}{" "}
                  {guideAssignments.length === 1 ? "trip" : "trips"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {guideAssignments.length === 0 ? (
                <p className="py-4 text-center text-sm text-text-secondary">
                  No guide assignments for today
                </p>
              ) : (
                <div className="divide-y divide-river-rock/10">
                  {guideAssignments.map((assignment) => (
                    <div
                      key={assignment.id}
                      className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-[2px] bg-success/10">
                          <UserCircle
                            className="h-4 w-4 text-success"
                            strokeWidth={1.5}
                          />
                        </div>
                        <div>
                          <p className="font-medium text-text-primary">
                            {assignment.guide_name}
                          </p>
                          <p className="text-xs text-text-secondary">
                            with {assignment.guest_name}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="flex items-center gap-1 text-sm text-text-primary">
                          <MapPin className="h-3 w-3" strokeWidth={1.5} />
                          {assignment.water_name}
                        </p>
                        {assignment.boat_name && (
                          <p className="font-mono-upstream text-xs text-text-secondary">
                            {assignment.boat_name}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Season Snapshot */}
          <Card>
            <CardHeader>
              <CardTitle>Season Snapshot</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Total Revenue
                  </span>
                  <span className="font-mono-upstream font-semibold text-text-primary">
                    ${seasonSnapshot.totalRevenue.toLocaleString()}
                  </span>
                </div>
                <div className="h-px bg-river-rock/10" />
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Avg. Occupancy
                  </span>
                  <span className="font-mono-upstream font-semibold text-text-primary">
                    {seasonSnapshot.avgOccupancy}%
                  </span>
                </div>
                <div className="h-px bg-river-rock/10" />
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Total Guests
                  </span>
                  <span className="font-mono-upstream font-semibold text-text-primary">
                    {seasonSnapshot.totalGuests}
                  </span>
                </div>
                <div className="h-px bg-river-rock/10" />
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Returning Guests
                  </span>
                  <span className="font-mono-upstream font-semibold text-text-primary">
                    {seasonSnapshot.returningGuestPct}%
                  </span>
                </div>
                <div className="h-px bg-river-rock/10" />
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Guide Utilization
                  </span>
                  <span className="font-mono-upstream font-semibold text-text-primary">
                    {seasonSnapshot.guideUtilization}%
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Bookings */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Recent Bookings</CardTitle>
                <Link
                  href="/bookings"
                  className="small-caps flex items-center gap-1 text-xs text-aged-gold transition-colors hover:text-copper"
                >
                  View All
                  <ArrowRight className="h-3 w-3" strokeWidth={1.5} />
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {recentBookings.length === 0 ? (
                <p className="py-4 text-center text-sm text-text-secondary">
                  No bookings yet
                </p>
              ) : (
                <div className="divide-y divide-river-rock/10">
                  {recentBookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="py-3 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-text-primary">
                            {booking.guest_name}
                          </p>
                          <p className="font-mono-upstream text-xs text-text-secondary">
                            {formatBookingId(booking.id)} &middot;{" "}
                            {formatDateRange(booking.check_in, booking.check_out)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono-upstream text-sm font-semibold text-text-primary">
                            ${booking.total_amount.toLocaleString()}
                          </p>
                          <Badge variant={statusBadge[booking.status]}>
                            {booking.status.replace("_", " ")}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Weekly Occupancy Forecast */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>This Week</CardTitle>
                <TrendingUp
                  className="h-4 w-4 text-success"
                  strokeWidth={1.5}
                />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {weeklyOccupancy.map((day) => (
                  <div key={day.date} className="flex items-center gap-3">
                    <span className="font-mono-upstream w-8 text-xs text-text-secondary">
                      {day.label}
                    </span>
                    <div className="h-2 flex-1 rounded-[1px] bg-river-rock/10">
                      <div
                        className="h-full rounded-[1px] bg-aged-gold transition-all"
                        style={{ width: `${day.occupancy}%` }}
                      />
                    </div>
                    <span className="font-mono-upstream w-8 text-right text-xs text-text-secondary">
                      {day.occupancy}%
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
