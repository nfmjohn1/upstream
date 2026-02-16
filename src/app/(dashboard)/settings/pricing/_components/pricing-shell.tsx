"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { SeasonalRate, PricingRule } from "@/types/database";
import type { LodgePricingData } from "@/lib/queries/pricing";
import {
  deleteSeasonalRate,
  deletePricingRule,
  togglePricingRule,
} from "@/lib/actions/pricing";
import { SeasonalRateModal } from "./seasonal-rate-modal";
import { DowRatesForm } from "./dow-rates-form";
import { PricingRuleModal } from "./pricing-rule-modal";

interface PricingShellProps {
  pricingData: LodgePricingData;
}

function formatDate(d: string) {
  return new Date(d + "T12:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function PricingShell({ pricingData }: PricingShellProps) {
  const [seasons, setSeasons] = useState(pricingData.seasonalRates);
  const [dowRates, setDowRates] = useState(pricingData.dayOfWeekRates);
  const [rules, setRules] = useState(pricingData.pricingRules);

  const [editingSeason, setEditingSeason] = useState<SeasonalRate | null>(null);
  const [showSeasonModal, setShowSeasonModal] = useState(false);
  const [editingRule, setEditingRule] = useState<PricingRule | null>(null);
  const [showRuleModal, setShowRuleModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDeleteSeason(id: string) {
    if (!confirm("Delete this seasonal rate?")) return;
    const result = await deleteSeasonalRate(id);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setSeasons((prev) => prev.filter((s) => s.id !== id));
  }

  async function handleDeleteRule(id: string) {
    if (!confirm("Delete this pricing rule?")) return;
    const result = await deletePricingRule(id);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setRules((prev) => prev.filter((r) => r.id !== id));
  }

  async function handleToggleRule(id: string, active: boolean) {
    const result = await togglePricingRule(id, active);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, active } : r)),
    );
  }

  return (
    <div className="space-y-8">
      {error && (
        <AlertBanner variant="danger" onDismiss={() => setError(null)}>
          {error}
        </AlertBanner>
      )}

      {/* ---------------------------------------------------------------- */}
      {/* Seasonal Rates */}
      {/* ---------------------------------------------------------------- */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Seasonal Rates</CardTitle>
            <Button
              size="sm"
              onClick={() => {
                setEditingSeason(null);
                setShowSeasonModal(true);
              }}
            >
              <Plus className="mr-1 h-4 w-4" strokeWidth={1.5} />
              Add Season
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {seasons.length === 0 ? (
            <p className="text-sm text-text-secondary">
              No seasonal rates configured. Room and package rates will stay at
              their base price year-round.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {seasons.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-col gap-2 rounded-[2px] border border-river-rock/20 bg-linen p-4"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-text-primary">{s.name}</p>
                      <p className="mt-0.5 text-xs text-text-secondary">
                        {formatDate(s.start_date)} – {formatDate(s.end_date)}
                      </p>
                    </div>
                    <Badge
                      variant={
                        s.multiplier > 1
                          ? "gold"
                          : s.multiplier < 1
                            ? "info"
                            : "default"
                      }
                    >
                      {s.multiplier}x
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <Badge variant="default">{s.applies_to}</Badge>
                    <div className="flex gap-1">
                      <button
                        className="rounded-[2px] p-1 text-text-secondary hover:text-aged-gold"
                        onClick={() => {
                          setEditingSeason(s);
                          setShowSeasonModal(true);
                        }}
                      >
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                      <button
                        className="rounded-[2px] p-1 text-text-secondary hover:text-danger"
                        onClick={() => handleDeleteSeason(s.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* ---------------------------------------------------------------- */}
      {/* Day-of-Week Multipliers */}
      {/* ---------------------------------------------------------------- */}
      <DowRatesForm
        initialRates={dowRates}
        onSaved={(updated) => setDowRates(updated)}
      />

      {/* ---------------------------------------------------------------- */}
      {/* Discount Rules */}
      {/* ---------------------------------------------------------------- */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Discount Rules</CardTitle>
            <Button
              size="sm"
              onClick={() => {
                setEditingRule(null);
                setShowRuleModal(true);
              }}
            >
              <Plus className="mr-1 h-4 w-4" strokeWidth={1.5} />
              Add Rule
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {rules.length === 0 ? (
            <p className="text-sm text-text-secondary">
              No discount rules configured. Add early-bird or returning-guest
              discounts to incentivize bookings.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {rules.map((r) => (
                <div
                  key={r.id}
                  className={cn(
                    "flex flex-col gap-2 rounded-[2px] border p-4",
                    r.active
                      ? "border-river-rock/20 bg-linen"
                      : "border-river-rock/10 bg-river-rock/5 opacity-60",
                  )}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-text-primary">{r.name}</p>
                      <p className="mt-0.5 text-xs text-text-secondary">
                        {r.type === "early_bird"
                          ? `Book ${r.min_days_advance}+ days in advance`
                          : `${r.min_past_trips}+ previous trips`}
                      </p>
                    </div>
                    <Badge variant="success">-{r.discount_percent}%</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          r.type === "early_bird" ? "gold" : "info"
                        }
                      >
                        {r.type === "early_bird"
                          ? "early bird"
                          : "returning guest"}
                      </Badge>
                      <button
                        className={cn(
                          "relative h-5 w-9 rounded-full transition-colors",
                          r.active ? "bg-aged-gold" : "bg-river-rock/30",
                        )}
                        onClick={() => handleToggleRule(r.id, !r.active)}
                      >
                        <span
                          className={cn(
                            "absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform",
                            r.active && "translate-x-4",
                          )}
                        />
                      </button>
                    </div>
                    <div className="flex gap-1">
                      <button
                        className="rounded-[2px] p-1 text-text-secondary hover:text-aged-gold"
                        onClick={() => {
                          setEditingRule(r);
                          setShowRuleModal(true);
                        }}
                      >
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                      <button
                        className="rounded-[2px] p-1 text-text-secondary hover:text-danger"
                        onClick={() => handleDeleteRule(r.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* ---------------------------------------------------------------- */}
      {/* Modals */}
      {/* ---------------------------------------------------------------- */}
      <SeasonalRateModal
        open={showSeasonModal}
        season={editingSeason}
        onClose={() => setShowSeasonModal(false)}
        onSaved={(saved) => {
          if (editingSeason) {
            setSeasons((prev) =>
              prev.map((s) => (s.id === saved.id ? saved : s)),
            );
          } else {
            setSeasons((prev) => [...prev, saved]);
          }
          setShowSeasonModal(false);
        }}
      />

      <PricingRuleModal
        open={showRuleModal}
        rule={editingRule}
        onClose={() => setShowRuleModal(false)}
        onSaved={(saved) => {
          if (editingRule) {
            setRules((prev) =>
              prev.map((r) => (r.id === saved.id ? saved : r)),
            );
          } else {
            setRules((prev) => [...prev, saved]);
          }
          setShowRuleModal(false);
        }}
      />
    </div>
  );
}
