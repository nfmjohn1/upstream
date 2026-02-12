import {
  BedDouble,
  CalendarDays,
  DollarSign,
  Users,
  TrendingUp,
  ArrowRight,
  MapPin,
  UserCircle,
} from "lucide-react";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";

// Demo data — will be replaced with Supabase queries
const todayArrivals = [
  { id: "1", guest: "Robert Traver", room: "Salmonfly Cabin", partySize: 2, time: "2:00 PM" },
  { id: "2", guest: "Norman Maclean", room: "Elk Suite", partySize: 4, time: "3:00 PM" },
  { id: "3", guest: "Tom McGuane", room: "Cutthroat Room", partySize: 1, time: "4:30 PM" },
];

const todayDepartures = [
  { id: "4", guest: "Lefty Kreh", room: "Blue Wing Cabin", partySize: 2 },
  { id: "5", guest: "Joan Wulff", room: "Trico Room", partySize: 1 },
];

const guideAssignments = [
  { guide: "Jake Morrison", guest: "Dave Whitlock", water: "Upper Madison", boat: "Drift Boat #3" },
  { guide: "Sarah Chen", guest: "John Gierach", water: "Spring Creek", boat: "—" },
  { guide: "Mike Dawson", guest: "Yvon Chouinard", water: "Lower Madison", boat: "Drift Boat #1" },
  { guide: "Elena Ruiz", guest: "Craig Mathews", water: "Yellowstone River", boat: "Drift Boat #5" },
];

const recentBookings = [
  { id: "B-1247", guest: "Ernest Schwiebert", dates: "Mar 15–19", status: "confirmed" as const, amount: 4200 },
  { id: "B-1248", guest: "Art Flick", dates: "Mar 22–25", status: "inquiry" as const, amount: 2800 },
  { id: "B-1249", guest: "Vincent Marinaro", dates: "Apr 1–5", status: "confirmed" as const, amount: 5100 },
  { id: "B-1250", guest: "Gary Borger", dates: "Apr 8–12", status: "inquiry" as const, amount: 4600 },
];

const statusBadge = {
  inquiry: "warning",
  confirmed: "success",
  checked_in: "info",
  checked_out: "default",
  completed: "default",
  cancelled: "danger",
} as const;

export default function DashboardPage() {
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
          <Button>
            <CalendarDays className="mr-2 h-4 w-4" strokeWidth={1.5} />
            New Booking
          </Button>
        }
      />

      {/* Stats Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Occupancy"
          value="75%"
          change="+12% vs last week"
          changeType="positive"
          icon={BedDouble}
        />
        <StatCard
          label="Revenue This Month"
          value="$48,200"
          change="+8% vs last month"
          changeType="positive"
          icon={DollarSign}
        />
        <StatCard
          label="Upcoming Bookings"
          value="23"
          change="Next 30 days"
          changeType="neutral"
          icon={CalendarDays}
        />
        <StatCard
          label="Guests In-House"
          value="14"
          change="3 arriving today"
          changeType="neutral"
          icon={Users}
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
                <Badge variant="gold">{todayArrivals.length} guests</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-river-rock/10">
                {todayArrivals.map((arrival) => (
                  <div
                    key={arrival.id}
                    className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar name={arrival.guest} size="sm" />
                      <div>
                        <p className="font-medium text-text-primary">
                          {arrival.guest}
                        </p>
                        <p className="text-xs text-text-secondary">
                          {arrival.room} &middot; Party of {arrival.partySize}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono-upstream text-sm text-text-secondary">
                      {arrival.time}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Departures */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Today&apos;s Departures</CardTitle>
                <Badge>{todayDepartures.length} guests</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-river-rock/10">
                {todayDepartures.map((departure) => (
                  <div
                    key={departure.id}
                    className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar name={departure.guest} size="sm" />
                      <div>
                        <p className="font-medium text-text-primary">
                          {departure.guest}
                        </p>
                        <p className="text-xs text-text-secondary">
                          {departure.room} &middot; Party of{" "}
                          {departure.partySize}
                        </p>
                      </div>
                    </div>
                    <Badge variant="info">Checking Out</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Guide Assignments */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Today&apos;s Guide Assignments</CardTitle>
                <Badge variant="success">{guideAssignments.length} trips</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-river-rock/10">
                {guideAssignments.map((assignment, idx) => (
                  <div
                    key={idx}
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
                          {assignment.guide}
                        </p>
                        <p className="text-xs text-text-secondary">
                          with {assignment.guest}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="flex items-center gap-1 text-sm text-text-primary">
                        <MapPin className="h-3 w-3" strokeWidth={1.5} />
                        {assignment.water}
                      </p>
                      <p className="font-mono-upstream text-xs text-text-secondary">
                        {assignment.boat}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Quick Stats */}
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
                    $248,400
                  </span>
                </div>
                <div className="h-px bg-river-rock/10" />
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Avg. Occupancy
                  </span>
                  <span className="font-mono-upstream font-semibold text-text-primary">
                    72%
                  </span>
                </div>
                <div className="h-px bg-river-rock/10" />
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Total Guests
                  </span>
                  <span className="font-mono-upstream font-semibold text-text-primary">
                    186
                  </span>
                </div>
                <div className="h-px bg-river-rock/10" />
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Returning Guests
                  </span>
                  <span className="font-mono-upstream font-semibold text-text-primary">
                    34%
                  </span>
                </div>
                <div className="h-px bg-river-rock/10" />
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Guide Utilization
                  </span>
                  <span className="font-mono-upstream font-semibold text-text-primary">
                    88%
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
                <button className="small-caps flex items-center gap-1 text-xs text-aged-gold transition-colors hover:text-copper">
                  View All
                  <ArrowRight className="h-3 w-3" strokeWidth={1.5} />
                </button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-river-rock/10">
                {recentBookings.map((booking) => (
                  <div key={booking.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-text-primary">
                          {booking.guest}
                        </p>
                        <p className="font-mono-upstream text-xs text-text-secondary">
                          {booking.id} &middot; {booking.dates}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono-upstream text-sm font-semibold text-text-primary">
                          ${booking.amount.toLocaleString()}
                        </p>
                        <Badge variant={statusBadge[booking.status]}>
                          {booking.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Occupancy Forecast */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>This Week</CardTitle>
                <TrendingUp className="h-4 w-4 text-success" strokeWidth={1.5} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                  (day, idx) => {
                    const occupancy = [75, 75, 88, 88, 100, 100, 63][idx];
                    return (
                      <div key={day} className="flex items-center gap-3">
                        <span className="font-mono-upstream w-8 text-xs text-text-secondary">
                          {day}
                        </span>
                        <div className="h-2 flex-1 rounded-[1px] bg-river-rock/10">
                          <div
                            className="h-full rounded-[1px] bg-aged-gold transition-all"
                            style={{ width: `${occupancy}%` }}
                          />
                        </div>
                        <span className="font-mono-upstream w-8 text-right text-xs text-text-secondary">
                          {occupancy}%
                        </span>
                      </div>
                    );
                  },
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
