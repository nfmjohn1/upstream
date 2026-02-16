"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Cloud, Sun, CloudRain, CloudSnow, CloudLightning, Droplets } from "lucide-react";
import { ScrollReveal } from "@/components/landing/scroll-reveal";

interface ForecastDay {
  date: string;
  temp_high: number;
  temp_low: number;
  condition: string;
  icon: string;
}

interface WeatherSectionProps {
  location: string;
}

const conditionIcons: Record<string, typeof Cloud> = {
  Clear: Sun,
  Clouds: Cloud,
  Rain: CloudRain,
  Drizzle: Droplets,
  Snow: CloudSnow,
  Thunderstorm: CloudLightning,
};

export function WeatherSection({ location }: WeatherSectionProps) {
  const [forecast, setForecast] = useState<ForecastDay[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!location) return;

    fetch(`/api/portal/weather?location=${encodeURIComponent(location)}`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => setForecast(data.forecast))
      .catch(() => setError(true));
  }, [location]);

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-6">
        <ScrollReveal>
          <p className="small-caps text-sm tracking-widest text-aged-gold">
            Weather
          </p>
          <h2 className="mt-4 font-display text-2xl font-bold text-text-primary sm:text-3xl">
            Local Forecast
          </h2>
          <p className="mt-6 font-body text-sm text-text-secondary">
            Weather forecast is temporarily unavailable. Check back closer to
            your trip!
          </p>
        </ScrollReveal>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-6">
      <ScrollReveal>
        <p className="small-caps text-sm tracking-widest text-aged-gold">
          Weather
        </p>
        <h2 className="mt-4 font-display text-2xl font-bold text-text-primary sm:text-3xl">
          Local Forecast
        </h2>
        {location && (
          <p className="mt-2 font-body text-sm text-text-secondary">
            {location}
          </p>
        )}
      </ScrollReveal>

      <ScrollReveal delay={100}>
        <div className="mt-10">
          {!forecast ? (
            // Loading skeleton
            <div className="grid grid-cols-5 gap-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="animate-pulse rounded-sm border border-river-rock/10 bg-white/30 p-4"
                >
                  <div className="mx-auto h-3 w-12 rounded bg-river-rock/10" />
                  <div className="mx-auto mt-4 h-8 w-8 rounded-full bg-river-rock/10" />
                  <div className="mx-auto mt-4 h-4 w-10 rounded bg-river-rock/10" />
                  <div className="mx-auto mt-2 h-3 w-8 rounded bg-river-rock/10" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {forecast.map((day, idx) => {
                const Icon = conditionIcons[day.condition] ?? Cloud;
                const date = new Date(day.date + "T00:00:00");

                return (
                  <div
                    key={day.date}
                    className="rounded-sm border border-river-rock/15 bg-white/50 p-5 text-center transition-colors hover:border-aged-gold/20"
                  >
                    <p className="small-caps text-xs tracking-widest text-text-secondary">
                      {idx === 0
                        ? "Today"
                        : format(date, "EEE")}
                    </p>
                    <p className="font-mono-upstream text-[10px] text-text-secondary/60">
                      {format(date, "MMM d")}
                    </p>

                    <Icon
                      className="mx-auto mt-3 h-8 w-8 text-aged-gold"
                      strokeWidth={1.2}
                    />

                    <p className="mt-3 font-mono-upstream text-lg font-bold text-text-primary">
                      {day.temp_high}°
                    </p>
                    <p className="font-mono-upstream text-xs text-text-secondary">
                      {day.temp_low}°
                    </p>

                    <p className="mt-2 font-body text-xs text-text-secondary">
                      {day.condition}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </ScrollReveal>
    </div>
  );
}
