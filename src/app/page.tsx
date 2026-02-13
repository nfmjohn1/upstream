import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { LandingNav } from "@/components/landing/landing-nav";
import { ScrollReveal } from "@/components/landing/scroll-reveal";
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
  ClipboardList,
  Palette,
  Zap,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */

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

const howItWorks = [
  {
    step: "01",
    icon: ClipboardList,
    title: "Sign Up & Set Up",
    description:
      "Create your account and walk through our guided setup wizard. Add your rooms, guides, waters, and packages in minutes.",
  },
  {
    step: "02",
    icon: Palette,
    title: "Make It Yours",
    description:
      "Upload your logo, choose your accent colors, and customize your guest portal. Upstream adapts to your lodge's brand.",
  },
  {
    step: "03",
    icon: Zap,
    title: "Start Booking",
    description:
      "Accept bookings, manage your calendar, process payments, and give your guests a premium experience from day one.",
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

const stats = [
  { value: "150+", label: "Lodges" },
  { value: "12,000+", label: "Bookings Managed" },
  { value: "98%", label: "Client Retention" },
  { value: "4.9/5", label: "Average Rating" },
];

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-parchment">
      {/* ==================== NAV ==================== */}
      <LandingNav />

      {/* ==================== HERO ==================== */}
      <section className="relative overflow-hidden pt-16">
        <div className="absolute inset-0 bg-midnight" />
        {/* Subtle dot pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23c4a265' fill-opacity='1'%3E%3Ccircle cx='1' cy='1' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
          }}
        />

        <div className="relative mx-auto max-w-6xl px-6 py-24 sm:py-32 lg:py-40">
          <div className="mx-auto max-w-3xl text-center">
            {/* Decorative line */}
            <div className="mx-auto mb-8 flex items-center justify-center gap-4">
              <div className="h-px w-12 bg-aged-gold/40 animate-landing-line-grow" />
              <p className="small-caps text-sm tracking-widest text-aged-gold animate-landing-fade-in">
                Purpose-Built for Fly Fishing Lodges
              </p>
              <div className="h-px w-12 bg-aged-gold/40 animate-landing-line-grow" />
            </div>

            <h1 className="font-display text-4xl font-bold leading-tight tracking-tight text-text-on-dark sm:text-5xl lg:text-6xl animate-landing-fade-in-delay-1">
              Your Lodge Deserves
              <br />
              <span className="text-aged-gold">Better Tools</span>
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-river-rock sm:text-xl animate-landing-fade-in-delay-2">
              Upstream is the booking and operations platform built by people
              who understand fly fishing lodges. Not generic SaaS reskinned for
              the outdoors.
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row animate-landing-fade-in-delay-3">
              <Link
                href="/signup"
                className="small-caps inline-flex items-center rounded-[2px] border border-aged-gold bg-aged-gold px-8 py-3.5 text-base font-semibold text-midnight transition-all hover:border-copper hover:bg-copper"
              >
                Start Your Free Trial
                <ArrowRight className="ml-2 h-4 w-4" strokeWidth={2} />
              </Link>
              <a
                href="#how-it-works"
                className="small-caps inline-flex items-center rounded-[2px] border border-river-rock/40 px-8 py-3.5 text-base font-semibold text-text-on-dark transition-all hover:border-aged-gold hover:text-aged-gold"
              >
                See How It Works
              </a>
            </div>

            <p className="mt-8 text-sm text-river-rock animate-landing-fade-in-delay-4">
              No credit card required &middot; 14-day free trial &middot; Set
              up in minutes
            </p>
          </div>

          {/* Dashboard Preview */}
          <div className="relative mx-auto mt-16 max-w-5xl animate-landing-fade-in-delay-4">
            <div className="overflow-hidden rounded-[2px] border border-deep-water/60 bg-deep-water shadow-2xl shadow-black/40">
              {/* Browser chrome */}
              <div className="flex items-center gap-2 border-b border-deep-water px-4 py-3">
                <div className="h-2.5 w-2.5 rounded-full bg-danger/40" />
                <div className="h-2.5 w-2.5 rounded-full bg-aged-gold/40" />
                <div className="h-2.5 w-2.5 rounded-full bg-success/40" />
                <div className="ml-4 flex h-5 flex-1 items-center rounded-[2px] bg-midnight/50 px-3">
                  <span className="font-mono text-[9px] text-river-rock/50">
                    app.upstream.fishing/dashboard
                  </span>
                </div>
              </div>
              <div className="flex">
                {/* Sidebar mockup */}
                <div className="hidden w-48 border-r border-deep-water/40 bg-midnight p-4 sm:block">
                  <div className="mb-6 flex items-center gap-2">
                    <div className="h-4 w-4 rounded-[1px] bg-aged-gold/40" />
                    <div className="h-3 w-16 rounded-[1px] bg-aged-gold/30" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 rounded-[2px] bg-deep-water/50 px-2 py-1.5">
                      <div className="h-3 w-3 rounded-[1px] bg-aged-gold/30" />
                      <div className="h-2.5 w-16 rounded-[1px] bg-aged-gold/25" />
                    </div>
                    {["Bookings", "Guests", "Rooms", "Guides"].map((item) => (
                      <div key={item} className="flex items-center gap-2 px-2 py-1.5">
                        <div className="h-3 w-3 rounded-[1px] bg-river-rock/15" />
                        <span className="small-caps text-[9px] text-river-rock/40">
                          {item}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                {/* Content area */}
                <div className="flex-1 bg-parchment p-4 sm:p-6">
                  {/* Stats row */}
                  <div className="grid grid-cols-4 gap-2 sm:gap-3">
                    {[
                      { label: "Occupancy", value: "75%", trend: "+8%" },
                      { label: "Revenue", value: "$48.2k", trend: "+12%" },
                      { label: "Bookings", value: "23", trend: "+3" },
                      { label: "In-House", value: "14", trend: "" },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className="rounded-[2px] border border-river-rock/15 bg-linen p-2 sm:p-3"
                      >
                        <p className="small-caps text-[8px] text-river-rock/60">
                          {stat.label}
                        </p>
                        <div className="mt-1 flex items-baseline gap-1">
                          <span className="font-mono text-sm font-bold text-text-primary sm:text-lg">
                            {stat.value}
                          </span>
                          {stat.trend && (
                            <span className="font-mono text-[8px] text-success">
                              {stat.trend}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                  {/* Content grid */}
                  <div className="mt-3 grid grid-cols-3 gap-2 sm:mt-4 sm:gap-3">
                    <div className="col-span-2 space-y-2 sm:space-y-3">
                      {/* Today's arrivals */}
                      <div className="rounded-[2px] border border-river-rock/15 bg-linen p-3 sm:p-4">
                        <p className="small-caps mb-2 text-[9px] font-semibold text-river-rock/50 sm:mb-3">
                          Today&apos;s Arrivals
                        </p>
                        <div className="space-y-2">
                          {[
                            { name: "R. Henderson", room: "Elk Lodge", time: "2:00 PM" },
                            { name: "M. & J. Whitfield", room: "Salmonfly Cabin", time: "3:30 PM" },
                            { name: "T. Nakamura", room: "River Suite", time: "4:00 PM" },
                          ].map((arrival) => (
                            <div key={arrival.name} className="flex items-center gap-2">
                              <div className="flex h-6 w-6 items-center justify-center rounded-[2px] bg-aged-gold/15 text-[8px] font-semibold text-aged-gold">
                                {arrival.name[0]}
                              </div>
                              <div className="flex-1">
                                <span className="text-[10px] font-medium text-text-primary">
                                  {arrival.name}
                                </span>
                              </div>
                              <span className="text-[9px] text-river-rock/60">
                                {arrival.room}
                              </span>
                              <span className="font-mono text-[9px] text-text-secondary">
                                {arrival.time}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                      {/* Guide assignments */}
                      <div className="rounded-[2px] border border-river-rock/15 bg-linen p-3 sm:p-4">
                        <p className="small-caps mb-2 text-[9px] font-semibold text-river-rock/50 sm:mb-3">
                          Guide Assignments
                        </p>
                        <div className="space-y-2">
                          {[
                            { guide: "Jake Morrison", water: "Upper Madison", guests: 2 },
                            { guide: "Sarah Chen", water: "Spring Creek", guests: 3 },
                            { guide: "Mike Tanner", water: "Lower Madison", guests: 2 },
                            { guide: "Bill Rodgers", water: "Gallatin River", guests: 1 },
                          ].map((assignment) => (
                            <div key={assignment.guide} className="flex items-center gap-2">
                              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-success/15 text-[8px] font-medium text-success">
                                {assignment.guide.split(" ").map((n) => n[0]).join("")}
                              </div>
                              <span className="text-[10px] font-medium text-text-primary">
                                {assignment.guide}
                              </span>
                              <span className="flex-1 text-right text-[9px] text-river-rock/60">
                                {assignment.water}
                              </span>
                              <span className="font-mono text-[9px] text-text-secondary">
                                {assignment.guests}p
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    {/* Sidebar widgets */}
                    <div className="space-y-2 sm:space-y-3">
                      <div className="rounded-[2px] border border-river-rock/15 bg-linen p-3 sm:p-4">
                        <p className="small-caps mb-2 text-[9px] font-semibold text-river-rock/50">
                          Room Status
                        </p>
                        <div className="space-y-1.5">
                          {[
                            { room: "Elk Lodge", status: "Occupied", color: "bg-info" },
                            { room: "Salmonfly", status: "Ready", color: "bg-success" },
                            { room: "River Suite", status: "Cleaning", color: "bg-warning" },
                            { room: "Cutthroat", status: "Occupied", color: "bg-info" },
                            { room: "Trico Cabin", status: "Ready", color: "bg-success" },
                          ].map((room) => (
                            <div key={room.room} className="flex items-center justify-between">
                              <span className="text-[9px] text-text-primary">
                                {room.room}
                              </span>
                              <div className="flex items-center gap-1">
                                <div className={`h-1.5 w-1.5 rounded-full ${room.color}`} />
                                <span className="text-[8px] text-river-rock/60">
                                  {room.status}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="rounded-[2px] border border-river-rock/15 bg-linen p-3 sm:p-4">
                        <p className="small-caps mb-2 text-[9px] font-semibold text-river-rock/50">
                          This Week
                        </p>
                        <div className="space-y-1.5">
                          {[
                            { label: "Arrivals", value: "6" },
                            { label: "Departures", value: "4" },
                            { label: "Rod Days", value: "38" },
                            { label: "Meals Served", value: "126" },
                          ].map((item) => (
                            <div key={item.label} className="flex items-center justify-between">
                              <span className="text-[9px] text-river-rock/60">
                                {item.label}
                              </span>
                              <span className="font-mono text-[10px] font-medium text-text-primary">
                                {item.value}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Glow effect under preview */}
            <div className="absolute -bottom-8 left-1/2 h-16 w-3/4 -translate-x-1/2 rounded-full bg-aged-gold/5 blur-3xl" />
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-parchment to-transparent" />
      </section>

      {/* ==================== SOCIAL PROOF BAR ==================== */}
      <section className="relative -mt-4 py-12">
        <div className="mx-auto max-w-4xl px-6">
          <ScrollReveal>
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="font-mono text-3xl font-bold text-text-primary sm:text-4xl">
                    {stat.value}
                  </p>
                  <p className="small-caps mt-1 text-xs text-text-secondary">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ==================== PROBLEM / SOLUTION ==================== */}
      <section className="relative py-24">
        <div className="mx-auto max-w-6xl px-6">
          <ScrollReveal>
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
          </ScrollReveal>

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
              <ScrollReveal key={idx} delay={idx * 100}>
                <div className="h-full rounded-[2px] border border-river-rock/20 bg-linen p-8">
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
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== HOW IT WORKS ==================== */}
      <section id="how-it-works" className="border-y border-river-rock/15 bg-linen py-24">
        <div className="mx-auto max-w-6xl px-6">
          <ScrollReveal>
            <div className="mx-auto max-w-3xl text-center">
              <p className="small-caps text-sm tracking-widest text-aged-gold">
                Get Started in Minutes
              </p>
              <h2 className="mt-4 font-display text-3xl font-bold text-text-primary sm:text-4xl">
                Three Steps to a
                <br />
                Better-Run Lodge
              </h2>
            </div>
          </ScrollReveal>

          <div className="relative mt-16 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-12">
            {/* Connecting line (desktop only) */}
            <div className="absolute left-0 right-0 top-12 hidden h-px bg-river-rock/20 md:block" />

            {howItWorks.map((step, idx) => (
              <ScrollReveal key={idx} delay={idx * 150}>
                <div className="relative text-center">
                  <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
                    <div className="absolute inset-0 rounded-full border border-river-rock/20 bg-parchment" />
                    <step.icon
                      className="relative h-8 w-8 text-aged-gold"
                      strokeWidth={1.5}
                    />
                  </div>
                  <p className="mt-6 font-mono text-xs font-semibold text-aged-gold">
                    Step {step.step}
                  </p>
                  <h3 className="mt-2 font-display text-xl font-bold text-text-primary">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                    {step.description}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>

          <ScrollReveal delay={500}>
            <div className="mt-12 text-center">
              <Link
                href="/signup"
                className="small-caps inline-flex items-center gap-2 text-sm font-semibold text-aged-gold transition-colors hover:text-copper"
              >
                Start your free trial today
                <ArrowRight className="h-4 w-4" strokeWidth={2} />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ==================== FEATURES ==================== */}
      <section id="features" className="bg-midnight py-24">
        <div className="mx-auto max-w-6xl px-6">
          <ScrollReveal>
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
          </ScrollReveal>

          <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, idx) => (
              <ScrollReveal key={idx} delay={(idx % 3) * 100}>
                <div className="group h-full rounded-[2px] border border-deep-water bg-deep-water/50 p-6 transition-all duration-300 hover:border-aged-gold/30">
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
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== GUEST PORTAL HIGHLIGHT ==================== */}
      <section className="py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <ScrollReveal>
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
            </ScrollReveal>

            {/* Portal Mockup */}
            <ScrollReveal delay={200}>
              <div className="rounded-[2px] border border-river-rock/20 bg-linen p-8">
                <div className="rounded-[2px] border border-river-rock/15 bg-parchment p-6">
                  <div className="flex items-center gap-3 border-b border-river-rock/15 pb-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-[2px] bg-aged-gold/20">
                      <Anchor className="h-5 w-5 text-aged-gold" strokeWidth={1.5} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-text-primary">
                        Madison River Lodge
                      </p>
                      <p className="text-xs text-text-secondary">
                        Guest Portal
                      </p>
                    </div>
                  </div>
                  <div className="mt-5 space-y-4">
                    <div>
                      <p className="small-caps text-[10px] tracking-widest text-river-rock">
                        Your Trip
                      </p>
                      <p className="mt-1 font-display text-lg font-semibold text-text-primary">
                        5-Night Guided Package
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
                        { label: "Balance payment ($2,400)", done: false },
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
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ==================== TESTIMONIALS ==================== */}
      <section
        id="testimonials"
        className="border-y border-river-rock/15 bg-linen py-24"
      >
        <div className="mx-auto max-w-6xl px-6">
          <ScrollReveal>
            <div className="mx-auto max-w-3xl text-center">
              <p className="small-caps text-sm tracking-widest text-aged-gold">
                Trusted by Lodge Owners
              </p>
              <h2 className="mt-4 font-display text-3xl font-bold text-text-primary sm:text-4xl">
                Hear From People Like You
              </h2>
            </div>
          </ScrollReveal>

          <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
            {testimonials.map((t, idx) => (
              <ScrollReveal key={idx} delay={idx * 100}>
                <div className="h-full rounded-[2px] border border-river-rock/15 bg-parchment p-8">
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
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== PRICING ==================== */}
      <section id="pricing" className="py-24">
        <div className="mx-auto max-w-6xl px-6">
          <ScrollReveal>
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
          </ScrollReveal>

          <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
            {pricingTiers.map((tier, idx) => (
              <ScrollReveal key={idx} delay={idx * 100}>
                <div
                  className={`relative h-full rounded-[2px] border p-8 ${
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
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== FINAL CTA ==================== */}
      <section className="bg-midnight py-24">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <ScrollReveal>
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
          </ScrollReveal>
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
                {[
                  { label: "Features", href: "#features" },
                  { label: "Pricing", href: "#pricing" },
                  { label: "Guest Portal", href: "#" },
                  { label: "Integrations", href: "#" },
                ].map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-sm text-text-secondary transition-colors hover:text-aged-gold"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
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
