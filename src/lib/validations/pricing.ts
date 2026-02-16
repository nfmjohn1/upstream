import { z } from "zod";

// ---------------------------------------------------------------------------
// Seasonal rate
// ---------------------------------------------------------------------------

export const seasonalRateSchema = z
  .object({
    name: z.string().min(1, "Name is required"),
    start_date: z.string().min(1, "Start date is required"),
    end_date: z.string().min(1, "End date is required"),
    multiplier: z.coerce
      .number()
      .min(0.01, "Must be greater than 0")
      .max(9.99, "Max 9.99"),
    applies_to: z.enum(["room", "package", "trip"]),
  })
  .refine((d) => d.end_date >= d.start_date, {
    message: "End date must be on or after start date",
    path: ["end_date"],
  });

export type SeasonalRateInput = z.input<typeof seasonalRateSchema>;

// ---------------------------------------------------------------------------
// Day-of-week rates (batch save of 7 rows)
// ---------------------------------------------------------------------------

export const dayOfWeekRatesSchema = z.object({
  rates: z
    .array(
      z.object({
        day_of_week: z.number().int().min(0).max(6),
        multiplier: z.coerce
          .number()
          .min(0.01, "Must be greater than 0")
          .max(9.99, "Max 9.99"),
      }),
    )
    .length(7),
  applies_to: z.enum(["room", "package", "trip"]),
});

export type DayOfWeekRatesInput = z.input<typeof dayOfWeekRatesSchema>;

// ---------------------------------------------------------------------------
// Pricing rule (early bird / returning guest)
// ---------------------------------------------------------------------------

export const pricingRuleSchema = z.object({
  name: z.string().min(1, "Name is required"),
  type: z.enum(["early_bird", "returning_guest"]),
  discount_percent: z.coerce
    .number()
    .min(0.01, "Must be greater than 0")
    .max(100, "Max 100%"),
  min_days_advance: z.coerce.number().int().min(1).nullable(),
  min_past_trips: z.coerce.number().int().min(1).nullable(),
  active: z.boolean(),
});

export type PricingRuleInput = z.input<typeof pricingRuleSchema>;
