"use client";

import { Bell, Search } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";

export function TopNav() {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-river-rock/20 bg-parchment/95 px-6 backdrop-blur-sm">
      {/* Left — Search */}
      <div className="flex items-center gap-3">
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-river-rock"
            strokeWidth={1.5}
          />
          <input
            type="text"
            placeholder="Search bookings, guests..."
            className="font-body w-64 rounded-[2px] border border-river-rock/20 bg-linen py-2 pl-10 pr-4 text-sm text-text-primary placeholder:text-river-rock transition-colors focus:border-aged-gold focus:outline-none"
          />
        </div>
      </div>

      {/* Right — Notifications + Profile */}
      <div className="flex items-center gap-4">
        {/* Notifications */}
        <button className="relative rounded-[2px] p-2 text-river-rock transition-colors hover:text-text-primary">
          <Bell className="h-5 w-5" strokeWidth={1.5} />
          {/* Unread indicator */}
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-aged-gold" />
        </button>

        {/* Divider */}
        <div className="h-6 w-px bg-river-rock/20" />

        {/* User */}
        <button className="flex items-center gap-3 rounded-[2px] p-1 transition-colors hover:bg-linen">
          <Avatar name="John Vishnesky" size="sm" />
          <div className="hidden text-left sm:block">
            <p className="text-sm font-medium text-text-primary">
              John Vishnesky
            </p>
            <p className="small-caps text-[10px] text-text-secondary">Owner</p>
          </div>
        </button>
      </div>
    </header>
  );
}
