"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
  { label: "Testimonials", href: "#testimonials" },
];

export function LandingNav() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith("#")) {
      e.preventDefault();
      setIsOpen(false);
      const el = document.querySelector(href);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  return (
    <>
      <nav
        className={cn(
          "fixed top-0 z-50 w-full border-b transition-all duration-300",
          scrolled
            ? "border-river-rock/10 bg-parchment/95 backdrop-blur-sm"
            : "border-transparent bg-transparent"
        )}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Logo variant={scrolled ? "dark" : "light"} size="md" />

          {/* Desktop links */}
          <div className="hidden items-center gap-8 md:flex">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleAnchorClick(e, link.href)}
                className={cn(
                  "small-caps text-sm transition-colors",
                  scrolled
                    ? "text-text-secondary hover:text-text-primary"
                    : "text-river-rock hover:text-text-on-dark"
                )}
              >
                {link.label}
              </a>
            ))}
            <Link
              href="/login"
              className={cn(
                "small-caps text-sm font-medium transition-colors",
                scrolled
                  ? "text-text-primary hover:text-aged-gold"
                  : "text-text-on-dark hover:text-aged-gold"
              )}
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

          {/* Mobile buttons */}
          <div className="flex items-center gap-3 md:hidden">
            <Link
              href="/signup"
              className="small-caps inline-flex items-center rounded-[2px] border border-aged-gold bg-aged-gold px-4 py-2 text-sm font-semibold text-midnight"
            >
              Get Started
            </Link>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-[2px] transition-colors",
                scrolled
                  ? "text-text-primary hover:bg-linen"
                  : "text-text-on-dark hover:bg-deep-water"
              )}
              aria-label="Toggle menu"
            >
              {isOpen ? (
                <X className="h-5 w-5" strokeWidth={1.5} />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile overlay */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-midnight/90 backdrop-blur-sm transition-opacity duration-300 md:hidden",
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={() => setIsOpen(false)}
      />

      {/* Mobile menu panel */}
      <div
        className={cn(
          "fixed right-0 top-0 z-40 h-full w-72 bg-midnight border-l border-deep-water transition-transform duration-300 md:hidden",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-end px-6">
          <button
            onClick={() => setIsOpen(false)}
            className="flex h-10 w-10 items-center justify-center text-text-on-dark"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>
        <div className="flex flex-col gap-1 px-6 pt-4">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleAnchorClick(e, link.href)}
              className="small-caps rounded-[2px] px-4 py-3 text-sm text-river-rock transition-colors hover:bg-deep-water hover:text-text-on-dark"
            >
              {link.label}
            </a>
          ))}
          <div className="my-4 h-px bg-deep-water" />
          <Link
            href="/login"
            className="small-caps rounded-[2px] px-4 py-3 text-sm text-text-on-dark transition-colors hover:bg-deep-water"
            onClick={() => setIsOpen(false)}
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="small-caps mt-2 flex items-center justify-center rounded-[2px] border border-aged-gold bg-aged-gold px-4 py-3 text-sm font-semibold text-midnight"
            onClick={() => setIsOpen(false)}
          >
            Start Free Trial
          </Link>
        </div>
      </div>
    </>
  );
}
