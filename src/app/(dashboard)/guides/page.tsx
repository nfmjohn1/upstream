import { Plus, Calendar } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";

const guides = [
  {
    id: "1",
    name: "Jake Morrison",
    photo: null,
    specialties: ["Dry Fly", "Nymph", "Streamers"],
    bio: "20 years guiding the Madison. Former Yellowstone park ranger. Specializes in trophy browns.",
    todayStatus: "on_trip" as const,
    todayWater: "Upper Madison",
    todayGuest: "Dave Whitlock",
    daysBooked: 22,
    daysAvailable: 28,
    rating: 4.9,
  },
  {
    id: "2",
    name: "Sarah Chen",
    photo: null,
    specialties: ["Spring Creeks", "Dry Fly", "Sight Fishing"],
    bio: "Expert on spring creek fishing. Published author and casting instructor.",
    todayStatus: "on_trip" as const,
    todayWater: "Spring Creek",
    todayGuest: "John Gierach",
    daysBooked: 19,
    daysAvailable: 28,
    rating: 4.8,
  },
  {
    id: "3",
    name: "Mike Dawson",
    photo: null,
    specialties: ["Float Trips", "Streamers", "Bass"],
    bio: "Third-generation Montana guide. Nobody reads the river like Mike.",
    todayStatus: "on_trip" as const,
    todayWater: "Lower Madison",
    todayGuest: "Yvon Chouinard",
    daysBooked: 25,
    daysAvailable: 28,
    rating: 4.7,
  },
  {
    id: "4",
    name: "Elena Ruiz",
    photo: null,
    specialties: ["Yellowstone", "Cutthroat", "Backcountry"],
    bio: "Backcountry specialist. Leads multi-day pack trips into the Absaroka wilderness.",
    todayStatus: "on_trip" as const,
    todayWater: "Yellowstone River",
    todayGuest: "Craig Mathews",
    daysBooked: 20,
    daysAvailable: 28,
    rating: 4.9,
  },
  {
    id: "5",
    name: "Ben Cooper",
    photo: null,
    specialties: ["Nymph", "Euro Nymphing", "Beginners"],
    bio: "Patient teacher and technical nympher. Best guide for first-time fly fishers.",
    todayStatus: "available" as const,
    todayWater: null,
    todayGuest: null,
    daysBooked: 16,
    daysAvailable: 28,
    rating: 4.6,
  },
  {
    id: "6",
    name: "Riley Thompson",
    photo: null,
    specialties: ["Streamers", "Trophy Trout", "Night Fishing"],
    bio: "If you want a 25-inch brown, Riley is your guide. Period.",
    todayStatus: "day_off" as const,
    todayWater: null,
    todayGuest: null,
    daysBooked: 21,
    daysAvailable: 28,
    rating: 4.8,
  },
];

const statusConfig = {
  on_trip: { label: "On Trip", variant: "success" as const },
  available: { label: "Available", variant: "info" as const },
  day_off: { label: "Day Off", variant: "default" as const },
};

export default function GuidesPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Guides"
        subtitle={`${guides.length} guides on staff`}
        actions={
          <div className="flex gap-3">
            <Button variant="outline">
              <Calendar className="mr-2 h-4 w-4" strokeWidth={1.5} />
              Schedule Grid
            </Button>
            <Button>
              <Plus className="mr-2 h-4 w-4" strokeWidth={1.5} />
              Add Guide
            </Button>
          </div>
        }
      />

      {/* Guide Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {guides.map((guide) => {
          const status = statusConfig[guide.todayStatus];
          const utilization = Math.round(
            (guide.daysBooked / guide.daysAvailable) * 100,
          );

          return (
            <Card
              key={guide.id}
              className="cursor-pointer transition-all duration-200 hover:border-aged-gold/50"
            >
              {/* Header */}
              <div className="flex items-start gap-4">
                <Avatar name={guide.name} size="lg" />
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-text-primary">
                        {guide.name}
                      </h3>
                      <Badge variant={status.variant} className="mt-1">
                        {status.label}
                      </Badge>
                    </div>
                    <span className="font-mono-upstream text-sm text-aged-gold">
                      {guide.rating}
                    </span>
                  </div>
                </div>
              </div>

              {/* Bio */}
              <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                {guide.bio}
              </p>

              {/* Specialties */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {guide.specialties.map((spec) => (
                  <Badge key={spec} variant="default">
                    {spec}
                  </Badge>
                ))}
              </div>

              {/* Today's Assignment */}
              {guide.todayWater && (
                <div className="mt-4 rounded-[2px] bg-parchment p-3">
                  <p className="small-caps text-[10px] font-semibold text-text-secondary">
                    Today
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-text-primary">
                    {guide.todayWater}
                  </p>
                  <p className="text-xs text-text-secondary">
                    with {guide.todayGuest}
                  </p>
                </div>
              )}

              {/* Utilization Bar */}
              <div className="mt-4 border-t border-river-rock/10 pt-4">
                <div className="flex items-center justify-between">
                  <span className="small-caps text-xs text-text-secondary">
                    Utilization
                  </span>
                  <span className="font-mono-upstream text-xs text-text-secondary">
                    {guide.daysBooked}/{guide.daysAvailable} days
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 rounded-[1px] bg-river-rock/10">
                  <div
                    className="h-full rounded-[1px] bg-aged-gold"
                    style={{ width: `${utilization}%` }}
                  />
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
