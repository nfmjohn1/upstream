import { z } from "zod";

// Step 1: Lodge Details
export const lodgeDetailsSchema = z.object({
  location: z.string().min(1, "Location is required"),
  description: z.string().max(500),
  phone: z.string(),
  email: z.string().email("Invalid email address").or(z.literal("")),
  website: z.string().url("Invalid URL").or(z.literal("")),
});

export type LodgeDetailsInput = z.infer<typeof lodgeDetailsSchema>;

// Step 2: Rooms
export const roomSchema = z.object({
  name: z.string().min(1, "Room name is required"),
  type: z.enum(["single", "double", "cabin", "suite"]),
  capacity: z.coerce.number().int().min(1, "At least 1").max(20),
  rate: z.coerce.number().min(0, "Rate must be positive"),
  amenities: z.array(z.string()),
  description: z.string().max(300),
});

export const roomsStepSchema = z.object({
  rooms: z.array(roomSchema).min(1, "Add at least one room"),
});

export type RoomInput = z.infer<typeof roomSchema>;
export type RoomsStepInput = z.infer<typeof roomsStepSchema>;

// Step 3: Guides
export const guideSchema = z.object({
  name: z.string().min(1, "Guide name is required"),
  bio: z.string().max(300),
  specialties: z.array(z.string()),
  pay_rate: z.coerce.number().min(0).nullable(),
  pay_type: z.enum(["flat", "percentage"]).nullable(),
});

export const guidesStepSchema = z.object({
  guides: z.array(guideSchema).min(1, "Add at least one guide"),
});

export type GuideInput = z.infer<typeof guideSchema>;
export type GuidesStepInput = z.infer<typeof guidesStepSchema>;

// Step 4: Waters
export const waterSchema = z.object({
  name: z.string().min(1, "Water name is required"),
  max_anglers: z.coerce.number().int().min(1, "At least 1"),
  max_boats: z.coerce.number().int().min(0),
  description: z.string().max(300),
  species: z.array(z.string()),
});

export const watersStepSchema = z.object({
  waters: z.array(waterSchema).min(1, "Add at least one water"),
});

export type WaterInput = z.infer<typeof waterSchema>;
export type WatersStepInput = z.infer<typeof watersStepSchema>;

// Step 5: Trip Types
export const tripTypeSchema = z.object({
  name: z.string().min(1, "Trip name is required"),
  duration: z.string().min(1, "Duration is required"),
  description: z.string().max(300),
  base_rate: z.coerce.number().min(0, "Rate must be positive"),
});

export const tripTypesStepSchema = z.object({
  trip_types: z.array(tripTypeSchema).min(1, "Add at least one trip type"),
});

export type TripTypeInput = z.infer<typeof tripTypeSchema>;
export type TripTypesStepInput = z.infer<typeof tripTypesStepSchema>;

// Step 6: Packages
export const packageSchema = z.object({
  name: z.string().min(1, "Package name is required"),
  description: z.string().max(300),
  includes_rooms: z.boolean(),
  includes_meals: z.boolean(),
  includes_guides: z.boolean(),
  base_rate: z.coerce.number().min(0, "Rate must be positive"),
  nights: z.coerce.number().int().min(1, "At least 1 night"),
});

export const packagesStepSchema = z.object({
  packages: z.array(packageSchema).min(1, "Add at least one package"),
});

export type PackageInput = z.infer<typeof packageSchema>;
export type PackagesStepInput = z.infer<typeof packagesStepSchema>;

// Step 8: Branding
export const brandingSchema = z.object({
  accent_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Invalid color"),
});

export type BrandingInput = z.infer<typeof brandingSchema>;
