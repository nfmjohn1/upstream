import { redirect } from "next/navigation";
import Link from "next/link";
import {
  UtensilsCrossed,
  Coffee,
  Sun,
  Moon,
  AlertTriangle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getKitchenData } from "@/lib/queries/kitchen";
import type { ForecastDay } from "@/lib/queries/kitchen";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { KitchenDateNav } from "./_components/kitchen-date-nav";
import { cn } from "@/lib/utils/cn";

function toDateString(d: Date): string {
  return d.toISOString().split("T")[0];
}

function formatDateRange(checkIn: string, checkOut: string): string {
  const cin = new Date(checkIn + "T12:00:00");
  const cout = new Date(checkOut + "T12:00:00");
  const month = cin.toLocaleDateString("en-US", { month: "short" });
  if (cin.getMonth() === cout.getMonth()) {
    return `${month} ${cin.getDate()}\u2013${cout.getDate()}`;
  }
  const month2 = cout.toLocaleDateString("en-US", { month: "short" });
  return `${month} ${cin.getDate()} \u2013 ${month2} ${cout.getDate()}`;
}

function formatDayLabel(dateStr: string): { day: string; weekday: string } {
  const d = new Date(dateStr + "T12:00:00");
  return {
    day: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    weekday: d.toLocaleDateString("en-US", { weekday: "short" }),
  };
}

export default async function KitchenPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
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

  const params = await searchParams;
  const today = toDateString(new Date());
  const date = params.date || today;
  const isToday = date === today;

  const { mealCounts, guestDietary, weekForecast } = await getKitchenData(
    supabase,
    profile.lodge_id,
    date,
  );

  // Compute counts for the summary card
  const guestsWithDietary = guestDietary.filter((g) => g.dietary).length;
  const guestsWithAllergies = guestDietary.filter((g) => g.allergies).length;
  const mealsIncludedCount = guestDietary.filter(
    (g) => g.packageIncludesMeals,
  ).length;
  const allergyGuests = guestDietary.filter((g) => g.allergies);

  // Count restrictions for stat subtitles
  const restrictionCount = guestDietary.filter(
    (g) => g.dietary || g.allergies,
  ).length;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Kitchen & Dietary"
        subtitle="Daily meal counts, dietary restrictions, and allergy alerts"
        actions={<KitchenDateNav date={date} isToday={isToday} />}
      />

      {/* Meal Count Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Breakfast"
          value={mealCounts.breakfast}
          change={
            restrictionCount > 0
              ? `${restrictionCount} with restrictions`
              : "No restrictions"
          }
          changeType="neutral"
          icon={Coffee}
        />
        <StatCard
          label="Lunch"
          value={mealCounts.lunch}
          change={`${mealCounts.totalGuests} total guests`}
          changeType="neutral"
          icon={Sun}
        />
        <StatCard
          label="Dinner"
          value={mealCounts.dinner}
          change={
            mealsIncludedCount > 0
              ? `${mealsIncludedCount} package meals`
              : "No package meals"
          }
          changeType="neutral"
          icon={Moon}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Dietary Matrix */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Dietary Matrix</CardTitle>
                <Badge variant="gold">
                  {guestDietary.length}{" "}
                  {guestDietary.length === 1 ? "booking" : "bookings"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {guestDietary.length === 0 ? (
                <div className="py-8 text-center">
                  <UtensilsCrossed
                    className="mx-auto mb-3 h-8 w-8 text-river-rock/30"
                    strokeWidth={1.5}
                  />
                  <p className="text-sm text-text-secondary">
                    No guests in-house for this date
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Guest</TableHead>
                      <TableHead>Room</TableHead>
                      <TableHead>Party</TableHead>
                      <TableHead>Dietary</TableHead>
                      <TableHead>Allergies</TableHead>
                      <TableHead>Dates</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {guestDietary.map((g) => (
                      <TableRow key={g.bookingId}>
                        <TableCell>
                          <Link
                            href={`/bookings/${g.bookingId}`}
                            className="font-medium text-aged-gold hover:underline"
                          >
                            {g.guestName}
                          </Link>
                        </TableCell>
                        <TableCell>
                          <span className="text-text-secondary">
                            {g.roomName ?? "\u2014"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="font-mono-upstream text-sm">
                            {g.partySize}
                          </span>
                        </TableCell>
                        <TableCell>
                          {g.dietary ? (
                            <span className="text-sm text-text-primary">
                              {g.dietary}
                            </span>
                          ) : (
                            <span className="text-sm text-text-secondary">
                              {"\u2014"}
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          {g.allergies ? (
                            <span className="flex items-center gap-1 text-sm text-danger">
                              <AlertTriangle
                                className="h-3 w-3 flex-shrink-0"
                                strokeWidth={1.5}
                              />
                              {g.allergies}
                            </span>
                          ) : (
                            <span className="text-sm text-text-secondary">
                              {"\u2014"}
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <span className="font-mono-upstream text-xs text-text-secondary">
                            {formatDateRange(g.checkIn, g.checkOut)}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          {/* 7-Day Meal Forecast */}
          <Card>
            <CardHeader>
              <CardTitle>7-Day Forecast</CardTitle>
            </CardHeader>
            <CardContent>
              {weekForecast.length === 0 ? (
                <p className="py-4 text-center text-sm text-text-secondary">
                  No forecast data available
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Total Guests</TableHead>
                      <TableHead>With Restrictions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {weekForecast.map((day, i) => {
                      const { day: dayLabel, weekday } = formatDayLabel(
                        day.date,
                      );
                      const isSelected = day.date === date;

                      return (
                        <TableRow
                          key={day.date}
                          className={cn(isSelected && "bg-aged-gold/5")}
                        >
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span
                                className={cn(
                                  "font-mono-upstream text-sm",
                                  isSelected
                                    ? "font-semibold text-aged-gold"
                                    : "text-text-primary",
                                )}
                              >
                                {dayLabel}
                              </span>
                              <span className="text-xs text-text-secondary">
                                {day.date === today
                                  ? "Today"
                                  : weekday}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="font-mono-upstream text-sm font-semibold text-text-primary">
                              {day.totalGuests}
                            </span>
                          </TableCell>
                          <TableCell>
                            {day.withRestrictions > 0 ? (
                              <span className="flex items-center gap-1 text-sm text-copper">
                                <AlertTriangle
                                  className="h-3 w-3"
                                  strokeWidth={1.5}
                                />
                                {day.withRestrictions}
                              </span>
                            ) : (
                              <span className="text-sm text-text-secondary">
                                0
                              </span>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Quick Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    In-House Guests
                  </span>
                  <span className="font-mono-upstream text-xl font-semibold text-text-primary">
                    {mealCounts.totalGuests}
                  </span>
                </div>
                <div className="h-px bg-river-rock/10" />
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Dietary Restrictions
                  </span>
                  <span className="font-mono-upstream font-semibold text-text-primary">
                    {guestsWithDietary}
                  </span>
                </div>
                <div className="h-px bg-river-rock/10" />
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Allergy Alerts
                  </span>
                  <span
                    className={cn(
                      "font-mono-upstream font-semibold",
                      guestsWithAllergies > 0
                        ? "text-danger"
                        : "text-text-primary",
                    )}
                  >
                    {guestsWithAllergies}
                  </span>
                </div>
                <div className="h-px bg-river-rock/10" />
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Package Meals
                  </span>
                  <span className="font-mono-upstream font-semibold text-text-primary">
                    {mealsIncludedCount}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Allergy Alerts */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Allergy Alerts</CardTitle>
                {allergyGuests.length > 0 && (
                  <Badge variant="danger">{allergyGuests.length}</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {allergyGuests.length === 0 ? (
                <p className="py-4 text-center text-sm text-text-secondary">
                  No allergy alerts for this date
                </p>
              ) : (
                <div className="divide-y divide-river-rock/10">
                  {allergyGuests.map((g) => (
                    <div
                      key={g.bookingId}
                      className="py-3 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            href={`/bookings/${g.bookingId}`}
                            className="font-medium text-text-primary hover:text-aged-gold"
                          >
                            {g.guestName}
                          </Link>
                          {g.roomName && (
                            <p className="text-xs text-text-secondary">
                              {g.roomName} &middot; Party of {g.partySize}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="mt-1.5 flex items-center gap-1.5 rounded-[2px] border border-danger/20 bg-danger/5 px-2.5 py-1.5">
                        <AlertTriangle
                          className="h-3.5 w-3.5 flex-shrink-0 text-danger"
                          strokeWidth={1.5}
                        />
                        <span className="text-sm font-medium text-danger">
                          {g.allergies}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
