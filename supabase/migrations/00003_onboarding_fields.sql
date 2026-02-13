-- Add onboarding tracking fields to lodges table
ALTER TABLE lodges
  ADD COLUMN onboarding_completed boolean NOT NULL DEFAULT false,
  ADD COLUMN onboarding_step int NOT NULL DEFAULT 0;
