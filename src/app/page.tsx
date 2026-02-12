import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import {
  CalendarDays,
  Users,
  BedDouble,
  BarChart3,
  Mail,
  CreditCard,
  MapPin,
  UserCircle,
  UtensilsCrossed,
  Shield,
  Anchor,
  ArrowRight,
  Check,
  Star,
  ChevronRight,
} from "lucide-react";

const features = [
  {
    icon: CalendarDays,
    title: "Visual Booking Calendar",
    description:
      "Room grids, guide grids, and water grids — all on one screen. Click any open date to create a booking in seconds.",
  },
  {
    icon: Users,
    title: "Guest CRM",
    description:
      "Every guest builds a profile over time. Trip history, dietary needs, gear preferences, lifetime value — all in one place.",
  },
  {
    icon: UserCircle,
    title: "Guide Management",
    description:
      "Scheduling, availability, fair rotation, daily trip sheets, and payroll — all purpose-built for fishing guides.",
  },
  {
    icon: BedDouble,
    title: "Room & Cabin Management",
    description:
      "Track occupancy, housekeeping status, maintenance, and rates across every room and cabin in your lodge.",
  },
  {
    icon: MapPin,
    title: "Water & Capacity Tracking",
    description:
      "Know exactly how many anglers are on each stretch of water. Track permits, rod days, and agency reporting requirements.",
  },
  {
    icon: UtensilsCrossed,
    title: "Kitchen & Dietary Dashboard",
    description:
      "Your kitchen knows exactly who needs gluten-free, who's vegetarian, and how many mouths to feed — every single meal.",
  },
  {
    icon: Mail,
    title: "Automated Communications",
    description:
      "Booking confirmations, pre-trip packets, balance reminders, and post-trip follow-ups — beautifully designed, sent automatically.",
  },
  {
    icon: CreditCard,
    title: "Payments & Invoicing",
    description:
      "Deposits, balance payments, refunds, and end-of-trip settlements. Stripe-powered with full invoice generation.",
  },
  {
    icon: BarChart3,
    title: "Reports & Analytics",
    description:
      "Occupancy rates, revenue by guide, seasonal comparisons, and agency reports — exportable to CSV and beautiful PDFs.",
  },
];

const testimonials = [
  {
    quote:
      "We switched from spreadsheets and sticky notes. Upstream paid for itself in the first week — just from the deposits we stopped losing track of.",
    author: "Ranch Manager",
    lodge: "A Montana Spring Creek Lodge",
    stars: 5,
  },
  {
    quote:
      "My guides actually use this. That's never happened before. The daily trip sheets alone save me an hour every morning.",
    author: "Lodge Owner",
    lodge: "An Alaska Salmon Lodge",
    stars: 5,
  },
  {
    quote:
      "The guest portal is what sold me. My clients get a premium experience before they even arrive. That's the whole point of what we do.",
    author: "Outfitter",
    lodge: "A Patagonia Fishing Destination",
    stars: 5,
  },
];

const pricingTiers = [
  {
    name: "Starter",
    price: 49,
    fee: "3%",
    description: "For small lodges getting started",
    limits: "Up to 2 rooms, 5 guides, 1 user",
    features: [
      "Booking calendar",
      "Guest CRM",
      "Guide scheduling",
      "Payment processing",
      "Email notifications",
      "Guest portal",
    ],
    cta: "Start Free Trial",
    highlighted: false,
  },
  {
    name: "Professional",
    price: 149,
    fee: "2%",
    description: "For established lodges ready to scale",
    limits: "Up to 15 rooms, unlimited guides, 5 users",
    features: [
      "Everything in Starter",
      "Kitchen & dietary dashboard",
      "Dynamic pricing",
      "Reporting & analytics",
      "Custom email templates",
      "Embeddable booking widget",
      "Equipment tracking",
      "Agency reports",
    ],
    cta: "Start Free Trial",
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: 299,
    fee: "1.5%",
    description: "For premier operations that demand the best",
    limits: "Unlimited everything",
    features: [
      "Everything in Professional",
      "Priority support",
      "Custom integrations",
      "Dedicated onboarding",
      "Multi-lodge management",
      "Advanced analytics",
      "API access",
      "White-label guest portal",
    ],
    cta: "Contact Us",
    highlighted: false,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-parchment">
      {/* ==================== NAV ==================== */}
      <nav className="fixed top-0 z-50 w-full border-b border-river-rock/10 bg-parchment/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Logo variant="dark" size="md" />
          <div className="hidden items-center gap-8 md:flex">
            <a
              href="#features"
              className="small-caps text-sm text-text-secondary transition-colors hover:text-text-primary"
            >
              Features
            </a>
            <a
              href="#pricing"
              className="small-caps text-sm text-text-secondary transition-colors hover:text-text-primary"
            >
              Pricing
            </a>
            <a
              href="#testimonials"
              className="small-caps text-sm text-text-secondary transition-colors hover:text-text-primary"
            >
              Testimonials
            </a>
            <Link
              href="/login"
              className="small-caps text-sm font-medium text-text-primary transition-colors hover:text-aged-gold"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="small-caps inline-flex items-center rounded-[2px] border border-aged-gold bg-aged-gold px-5 py-2 text-sm font-semibold text-midnight transition-all hover:border-copper hover:bg-copper"
            >
              Get Started
            </Link>
          </div>
          <Link
            href="/signup"
            className="small-caps inline-flex items-center rounded-[2px] border border-aged-gold bg-aged-gold px-4 py-2 text-sm font-semibold text-midnight md:hidden"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* ==================== HERO ==================== */}
      <section className="relative overflow-hidden pt-16">
        <div className="absolute inset-0 bg-midnight" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23c4a265' fill-opacity='1'%3E%3Ccircle cx='1' cy='1' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
          }}
        />

        <div className="relative mx-auto max-w-6xl px-6 py-24 sm:py-32 lg:py-40">
          <div className="mx-auto max-w-3xl text-center">
            <p className="small-caps text-sm tracking-widest text-aged-gold">
              Purpose-Built for Fly Fishing Lodges
            </p>

            <h1 className="mt-6 font-display text-4xl font-bold leading-tight tracking-tight text-text-on-dark sm:text-5xl lg:text-6xl">
              Your Lodge Deserves
              <br />
              <span className="text-aged-gold">Better Tools</span>
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-river-rock sm:text-xl">
              Upstream is the booking and operations platform built by people
              who understand fly fishing lodges. Not generic SaaS reskinned for
              the outdoors.
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/signup"
                className="small-caps inline-flex items-center rounded-[2px] border border-aged-gold bg-aged-gold px-8 py-3.5 text-base font-semibold text-midnight transition-all hover:border-copper hover:bg-copper"
              >
                Start Your Free Trial
                <ArrowRight className="ml-2 h-4 w-4" strokeWidth={2} />
              </Link>
              <a
                href="#features"
                className="small-caps inline-flex items-center rounded-[2px] border border-river-rock/40 px-8 py-3.5 text-base font-semibold text-text-on-dark transition-all hover:border-aged-gold hover:text-aged-gold"
              >
                See How It Works
              </a>
            </div>

            <p className="mt-8 text-sm text-river-rock">
              No credit card required &middot; 14-day free trial &middot; Set
              up in minutes
            </p>
          </div>

          {/* Dashboard Preview */}
          <div className="relative mx-auto mt-16 max-w-5xl">
            <div className="overflow-hidden rounded-[2px] border border-deep-water/60 bg-deep-water shadow-2xl shadow-black/40">
              <div className="flex items-center gap-2 border-b border-deep-water px-4 py-3">
                <div className="h-2.5 w-2.5 rounded-full bg-river-rock/30" />
                <div className="h-2.5 w-2.5 rounded-full bg-river-rock/30" />
                <div className="h-2.5 w-2.5 rounded-full bg-river-rock/30" />
                <div className="ml-4 h-5 flex-1 rounded-[2px] bg-midnight/50" />
              </div>
              <div className="flex">
                <div className="hidden w-48 border-r border-deep-water/40 bg-midnight p-4 sm:block">
                  <div className="mb-6 h-5 w-24 rounded-[1px] bg-aged-gold/30" />
                  <div className="space-y-3">
                    <div className="h-3 w-28 rounded-[1px] bg-aged-gold/20" />
                    <div className="h-3 w-20 rounded-[1px] bg-river-rock/15" />
                    <div className="h-3 w-24 rounded-[1px] bg-river-rock/15" />
                    <div className="h-3 w-16 rounded-[1px] bg-river-rock/15" />
                    <div className="mt-6 h-3 w-20 rounded-[1px] bg-river-rock/10" />
                    <div className="h-3 w-24 rounded-[1px] bg-river-rock/15" />
                    <div className="h-3 w-18 rounded-[1px] bg-river-rock/15" />
                  </div>
                </div>
                <div className="flex-1 bg-parchment p-6">
                  <div className="grid grid-cols-4 gap-3">
                    {[
                      { label: "Occupancy", value: "75%" },
                      { label: "Revenue", value: "$48.2k" },
                      { label: "Bookings", value: "23" },
                      { label: "In-House", value: "14" },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className="rounded-[2px] border border-river-rock/15 bg-linen p-3"
                      >
                        <div className="h-2 w-12 rounded-[1px] bg-river-rock/20" />
                        <div className="mt-2 font-mono text-lg font-bold text-text-primary">
                          {stat.value}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-3">
                    <div className="col-span-2 space-y-3">
                      <div className="rounded-[2px] border border-river-rock/15 bg-linen p-4">
                        <div className="mb-3 h-3 w-28 rounded-[1px] bg-river-rock/20" />
                        <div className="space-y-2">
                          {[1, 2, 3].map((i) => (
                            <div key={i} className="flex items-center gap-2">
                              <div className="h-6 w-6 rounded-[2px] bg-aged-gold/15" />
                              <div className="h-2.5 flex-1 rounded-[1px] bg-river-rock/10" />
                              <div className="h-2.5 w-12 rounded-[1px] bg-river-rock/10" />
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="rounded-[2px] border border-river-rock/15 bg-linen p-4">
                        <div className="mb-3 h-3 w-36 rounded-[1px] bg-river-rock/20" />
                        <div className="space-y-2">
                          {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="flex items-center gap-2">
                              <div className="h-6 w-6 rounded-full bg-success/15" />
                              <div className="h-2.5 w-20 rounded-[1px] bg-river-rock/10" />
                              <div className="h-2.5 flex-1 rounded-[1px] bg-river-rock/8" />
                              <div className="h-2.5 w-16 rounded-[1px] bg-river-rock/10" />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="rounded-[2px] border border-river-rock/15 bg-linen p-4">
                        <div className="mb-3 h-3 w-24 rounded-[1px] bg-river-rock/20" />
                        <div className="space-y-2.5">
                          {[1, 2, 3, 4, 5].map((i) => (
                            <div key={i} className="flex justify-between">
                              <div className="h-2 w-16 rounded-[1px] bg-river-rock/15" />
                              <div className="h-2 w-10 rounded-[1px] bg-river-rock/15" />
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="rounded-[2px] border border-river-rock/15 bg-linen p-4">
                        <div className="mb-3 h-3 w-28 rounded-[1px] bg-river-rock/20" />
                        <div className="space-y-2">
                          {[1, 2, 3].map((i) => (
                            <div key={i}>
                              <div className="h-2 w-full rounded-[1px] bg-river-rock/8" />
                              <div className="mt-1 flex justify-between">
                                <div className="h-1.5 w-8 rounded-[1px] bg-river-rock/10" />
                                <div className="h-1.5 w-6 rounded-[1px] bg-river-rock/10" />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-8 left-1/2 h-16 w-3/4 -translate-x-1/2 rounded-full bg-aged-gold/5 blur-3xl" />
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-parchment to-transparent" />
      </section>

      {/* ==================== PROBLEM / SOLUTION ==================== */}
      <section className="relative py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-3xl text-center">
            <p className="small-caps text-sm tracking-widest text-aged-gold">
              The Problem
            </p>
            <h2 className="mt-4 font-display text-3xl font-bold text-text-primary sm:text-4xl">
              You Run a World-Class Lodge.
              <br />
              Your Software Should Match.
            </h2>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-text-secondary">
              You&apos;re using spreadsheets, sticky notes, and three different
              apps duct-taped together. Your guides are texting you at 5am
              asking who they have today. Your kitchen doesn&apos;t know about
              the gluten-free guest arriving tomorrow. And you just lost track
              of a $2,400 deposit.
            </p>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                pain: "Scattered across spreadsheets",
                solution: "One dashboard for everything",
                detail:
                  "Bookings, guests, guides, rooms, payments — all in one beautifully organized platform.",
              },
              {
                pain: "Guests feel like a number",
                solution: "A premium guest experience",
                detail:
                  "Branded guest portals, automated welcome packets, and a CRM that remembers every preference.",
              },
              {
                pain: "Generic software that doesn't fit",
                solution: "Built for fly fishing lodges",
                detail:
                  "Guide rotations, water capacity, rod days, dietary management — features that actually matter to you.",
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="rounded-[2px] border border-river-rock/20 bg-linen p-8"
              >
                <p className="text-sm font-medium text-danger line-through decoration-danger/40">
                  {item.pain}
                </p>
                <p className="mt-2 font-display text-lg font-semibold text-text-primary">
                  {item.solution}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== FEATURES ==================== */}
      <section id="features" className="bg-midnight py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-3xl text-center">
            <p className="small-caps text-sm tracking-widest text-aged-gold">
              Everything You Need
            </p>
            <h2 className="mt-4 font-display text-3xl font-bold text-text-on-dark sm:text-4xl">
              Purpose-Built Features for
              <br />
              Lodge Operations
            </h2>
            <p className="mt-4 text-lg text-river-rock">
              Every feature was designed by people who&apos;ve spent time in lodges,
              not by people who&apos;ve only read about them.
            </p>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, idx) => (
              <div
                key={idx}
                className="group rounded-[2px] border border-deep-water bg-deep-water/50 p-6 transition-all duration-300 hover:border-aged-gold/30"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-[2px] bg-aged-gold/10 transition-colors group-hover:bg-aged-gold/20">
                  <feature.icon
                    className="h-5 w-5 text-aged-gold"
                    strokeWidth={1.5}
                  />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-text-on-dark">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-river-rock">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== GUEST PORTAL HIGHLIGHT ==================== */}
      <section className="py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div>
              <p className="small-caps text-sm tracking-widest text-aged-gold">
                Your Secret Weapon
              </p>
              <h2 className="mt-4 font-display text-3xl font-bold text-text-primary sm:text-4xl">
                A Guest Portal That
                <br />
                Sells the Experience
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-text-secondary">
                Every guest gets a stunning, branded portal where they can view
                their trip details, sign waivers, fill out preferences, and pay
                their balance — before they ever set foot on your property.
              </p>
              <ul className="mt-8 space-y-3">
                {[
                  "Branded with your lodge's identity",
                  "E-signatures on waivers and liability releases",
                  "Pre-trip questionnaires (dietary, gear, experience)",
                  "Secure payment processing",
                  "Guide bio and trip details",
                  "Downloadable trip information packet",
                ].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <Check
                      className="mt-0.5 h-4 w-4 flex-shrink-0 text-success"
                      strokeWidth={2}
                    />
                    <span className="text-sm text-text-primary">{item}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/signup"
                className="small-caps mt-8 inline-flex items-center gap-2 text-sm font-semibold text-aged-gold transition-colors hover:text-copper"
              >
                See it in action
                <ChevronRight className="h-4 w-4" strokeWidth={2} />
              </Link>
            </div>

            {/* Portal Mockup */}
            <div className="rounded-[2px] border border-river-rock/20 bg-linen p-8">
              <div className="rounded-[2px] border border-river-rock/15 bg-parchment p-6">
                <div className="flex items-center gap-3 border-b border-river-rock/15 pb-4">
                  <div className="h-10 w-10 rounded-[2px] bg-aged-gold/20" />
                  <div>
                    <div className="h-3 w-32 rounded-[1px] bg-river-rock/25" />
                    <div className="mt-1.5 h-2 w-20 rounded-[1px] bg-river-rock/15" />
                  </div>
                </div>
                <div className="mt-5 space-y-4">
                  <div>
                    <p className="small-caps text-[10px] tracking-widest text-river-rock">
                      Your Trip
                    </p>
                    <p className="mt-1 font-display text-lg font-semibold text-text-primary">
                      Madison River Lodge
                    </p>
                    <p className="font-mono text-sm text-text-secondary">
                      March 15 — 19, 2026
                    </p>
                  </div>
                  <div className="h-px bg-river-rock/15" />
                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-[2px] bg-linen p-3">
                      <p className="small-caps text-[10px] text-river-rock">
                        Room
                      </p>
                      <p className="mt-1 text-sm font-medium text-text-primary">
                        Salmonfly Cabin
                      </p>
                    </div>
                    <div className="rounded-[2px] bg-linen p-3">
                      <p className="small-caps text-[10px] text-river-rock">
                        Guide
                      </p>
                      <p className="mt-1 text-sm font-medium text-text-primary">
                        Jake Morrison
                      </p>
                    </div>
                  </div>
                  <div className="h-px bg-river-rock/15" />
                  <div className="space-y-2.5">
                    {[
                      { label: "Waiver signed", done: true },
                      { label: "Dietary preferences", done: true },
                      { label: "Fishing license uploaded", done: false },
                      { label: "Balance payment", done: false },
                    ].map((task, idx) => (
                      <div key={idx} className="flex items-center gap-2.5">
                        <div
                          className={`flex h-5 w-5 items-center justify-center rounded-[2px] border ${task.done ? "border-success bg-success/10" : "border-river-rock/30"}`}
                        >
                          {task.done && (
                            <Check
                              className="h-3 w-3 text-success"
                              strokeWidth={2.5}
                            />
                          )}
                        </div>
                        <span
                          className={`text-sm ${task.done ? "text-text-secondary line-through" : "text-text-primary"}`}
                        >
                          {task.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== TESTIMONIALS ==================== */}
      <section
        id="testimonials"
        className="border-y border-river-rock/15 bg-linen py-24"
      >
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-3xl text-center">
            <p className="small-caps text-sm tracking-widest text-aged-gold">
              Trusted by Lodge Owners
            </p>
            <h2 className="mt-4 font-display text-3xl font-bold text-text-primary sm:text-4xl">
              Hear From People Like You
            </h2>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
            {testimonials.map((t, idx) => (
              <div
                key={idx}
                className="rounded-[2px] border border-river-rock/15 bg-parchment p-8"
              >
                <div className="flex gap-0.5">
                  {Array.from({ length: t.stars }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 fill-aged-gold text-aged-gold"
                      strokeWidth={0}
                    />
                  ))}
                </div>
                <blockquote className="mt-4 text-sm leading-relaxed text-text-primary">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <div className="mt-6 border-t border-river-rock/15 pt-4">
                  <p className="text-sm font-medium text-text-primary">
                    {t.author}
                  </p>
                  <p className="text-xs text-text-secondary">{t.lodge}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== PRICING ==================== */}
      <section id="pricing" className="py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-3xl text-center">
            <p className="small-caps text-sm tracking-widest text-aged-gold">
              Simple, Transparent Pricing
            </p>
            <h2 className="mt-4 font-display text-3xl font-bold text-text-primary sm:text-4xl">
              Plans That Scale With Your Lodge
            </h2>
            <p className="mt-4 text-lg text-text-secondary">
              Start free for 14 days. No credit card required. Upgrade anytime.
            </p>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
            {pricingTiers.map((tier, idx) => (
              <div
                key={idx}
                className={`relative rounded-[2px] border p-8 ${
                  tier.highlighted
                    ? "border-aged-gold bg-linen"
                    : "border-river-rock/20 bg-linen"
                }`}
              >
                {tier.highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="small-caps rounded-[2px] bg-aged-gold px-3 py-1 text-xs font-semibold text-midnight">
                      Most Popular
                    </span>
                  </div>
                )}
                <div>
                  <h3 className="font-display text-xl font-bold text-text-primary">
                    {tier.name}
                  </h3>
                  <p className="mt-1 text-sm text-text-secondary">
                    {tier.description}
                  </p>
                </div>
                <div className="mt-6">
                  <span className="font-mono text-4xl font-bold text-text-primary">
                    ${tier.price}
                  </span>
                  <span className="text-text-secondary">/month</span>
                  <p className="mt-1 font-mono text-sm text-text-secondary">
                    + {tier.fee} per transaction
                  </p>
                </div>
                <p className="mt-4 text-xs text-text-secondary">
                  {tier.limits}
                </p>
                <Link
                  href="/signup"
                  className={`small-caps mt-6 flex w-full items-center justify-center rounded-[2px] border px-5 py-3 text-sm font-semibold transition-all ${
                    tier.highlighted
                      ? "border-aged-gold bg-aged-gold text-midnight hover:border-copper hover:bg-copper"
                      : "border-river-rock/40 text-text-primary hover:border-aged-gold hover:text-aged-gold"
                  }`}
                >
                  {tier.cta}
                </Link>
                <ul className="mt-8 space-y-3 border-t border-river-rock/15 pt-6">
                  {tier.features.map((f, fIdx) => (
                    <li key={fIdx} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-success"
                        strokeWidth={2}
                      />
                      <span className="text-sm text-text-primary">{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== FINAL CTA ==================== */}
      <section className="bg-midnight py-24">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <Anchor
            className="mx-auto h-12 w-12 text-aged-gold/40"
            strokeWidth={1}
          />
          <h2 className="mt-6 font-display text-3xl font-bold text-text-on-dark sm:text-4xl">
            Ready to Run Your Lodge
            <br />
            <span className="text-aged-gold">The Way It Deserves?</span>
          </h2>
          <p className="mt-4 text-lg text-river-rock">
            Join lodges across Montana, Alaska, Colorado, and Patagonia who&apos;ve
            made the switch to Upstream.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/signup"
              className="small-caps inline-flex items-center rounded-[2px] border border-aged-gold bg-aged-gold px-8 py-3.5 text-base font-semibold text-midnight transition-all hover:border-copper hover:bg-copper"
            >
              Start Your Free Trial
              <ArrowRight className="ml-2 h-4 w-4" strokeWidth={2} />
            </Link>
            <Link
              href="/login"
              className="small-caps inline-flex items-center rounded-[2px] border border-river-rock/40 px-8 py-3.5 text-base font-semibold text-text-on-dark transition-all hover:border-aged-gold hover:text-aged-gold"
            >
              Sign In
            </Link>
          </div>
          <p className="mt-6 text-sm text-river-rock">
            14-day free trial &middot; No credit card required
          </p>
        </div>
      </section>

      {/* ==================== FOOTER ==================== */}
      <footer className="border-t border-river-rock/15 bg-parchment py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid grid-cols-1 gap-12 md:grid-cols-4">
            <div className="md:col-span-1">
              <Logo variant="dark" size="md" />
              <p className="mt-4 text-sm leading-relaxed text-text-secondary">
                The premier booking and operations platform purpose-built for
                fly fishing lodges.
              </p>
            </div>
            <div>
              <p className="small-caps text-xs font-semibold tracking-widest text-text-primary">
                Product
              </p>
              <ul className="mt-4 space-y-2.5">
                {["Features", "Pricing", "Guest Portal", "Integrations"].map(
                  (link) => (
                    <li key={link}>
                      <a
                        href="#"
                        className="text-sm text-text-secondary transition-colors hover:text-aged-gold"
                      >
                        {link}
                      </a>
                    </li>
                  ),
                )}
              </ul>
            </div>
            <div>
              <p className="small-caps text-xs font-semibold tracking-widest text-text-primary">
                Company
              </p>
              <ul className="mt-4 space-y-2.5">
                {["About", "Blog", "Careers", "Contact"].map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="text-sm text-text-secondary transition-colors hover:text-aged-gold"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="small-caps text-xs font-semibold tracking-widest text-text-primary">
                Legal
              </p>
              <ul className="mt-4 space-y-2.5">
                {["Privacy Policy", "Terms of Service", "Security"].map(
                  (link) => (
                    <li key={link}>
                      <a
                        href="#"
                        className="text-sm text-text-secondary transition-colors hover:text-aged-gold"
                      >
                        {link}
                      </a>
                    </li>
                  ),
                )}
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-river-rock/15 pt-8 sm:flex-row">
            <p className="text-xs text-text-secondary">
              &copy; 2026 Upstream. All rights reserved.
            </p>
            <p className="text-xs text-river-rock">
              Built with care in Montana.
            </p>
          </div>
        </div>
      </footer>

      {/* SSL Trust Badge */}
      <div className="fixed bottom-6 right-6 z-40 hidden lg:block">
        <div className="flex items-center gap-2 rounded-[2px] border border-river-rock/20 bg-linen/95 px-4 py-2.5 shadow-sm backdrop-blur-sm">
          <Shield className="h-4 w-4 text-success" strokeWidth={1.5} />
          <span className="small-caps text-[10px] font-semibold text-text-secondary">
            256-bit SSL Encrypted
          </span>
        </div>
      </div>
    </div>
  );
}
