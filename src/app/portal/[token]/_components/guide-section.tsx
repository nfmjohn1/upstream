"use client";

import { format } from "date-fns";
import { ScrollReveal } from "@/components/landing/scroll-reveal";
import type { PortalGuideInfo, PortalGuideAssignment } from "@/lib/queries/portal";

interface GuideSectionProps {
  guides: PortalGuideInfo[];
  assignments: PortalGuideAssignment[];
}

export function GuideSection({ guides, assignments }: GuideSectionProps) {
  return (
    <div className="mx-auto max-w-4xl px-6">
      <ScrollReveal>
        <p className="small-caps text-sm tracking-widest text-aged-gold">
          Your Guides
        </p>
        <h2 className="mt-4 font-display text-2xl font-bold text-text-primary sm:text-3xl">
          Meet the Team
        </h2>
      </ScrollReveal>

      <div className="mt-10 grid gap-8 sm:grid-cols-2">
        {guides.map((guide, idx) => {
          const guideAssignments = assignments.filter(
            (a) => a.guide_id === guide.id,
          );

          return (
            <ScrollReveal key={guide.id} delay={100 + idx * 80}>
              <div className="rounded-sm border border-river-rock/15 bg-white/50 p-6">
                {/* Guide header */}
                <div className="flex items-start gap-4">
                  {/* Avatar */}
                  {guide.photo_url ? (
                    <img
                      src={guide.photo_url}
                      alt={guide.name}
                      className="h-16 w-16 shrink-0 rounded-sm border border-river-rock/15 object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-sm bg-midnight text-lg font-bold text-aged-gold">
                      {guide.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)}
                    </div>
                  )}

                  <div className="min-w-0">
                    <h3 className="font-display text-lg font-bold text-text-primary">
                      {guide.name}
                    </h3>
                    {guide.specialties.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {guide.specialties.map((s) => (
                          <span
                            key={s}
                            className="small-caps rounded-sm border border-aged-gold/20 bg-aged-gold/5 px-2 py-0.5 text-[10px] tracking-wider text-aged-gold"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Bio */}
                {guide.bio && (
                  <p className="mt-4 font-body text-sm leading-relaxed text-text-secondary">
                    {guide.bio}
                  </p>
                )}

                {/* Assigned dates */}
                {guideAssignments.length > 0 && (
                  <div className="mt-5 border-t border-river-rock/10 pt-4">
                    <p className="small-caps text-[10px] tracking-widest text-text-secondary">
                      Your Days Together
                    </p>
                    <div className="mt-2 space-y-1.5">
                      {guideAssignments.map((a) => (
                        <div
                          key={a.id}
                          className="flex items-center justify-between text-sm"
                        >
                          <span className="font-mono-upstream text-xs text-text-primary">
                            {format(
                              new Date(a.date + "T00:00:00"),
                              "EEE, MMM d",
                            )}
                          </span>
                          <span className="font-body text-xs text-text-secondary">
                            {[a.water_name, a.trip_type_name]
                              .filter(Boolean)
                              .join(" · ") || "TBD"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </ScrollReveal>
          );
        })}
      </div>
    </div>
  );
}
