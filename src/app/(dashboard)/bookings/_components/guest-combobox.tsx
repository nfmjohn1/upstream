"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Search, X, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { searchGuestsAction } from "@/lib/actions/bookings";

interface GuestResult {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
}

interface GuestComboboxProps {
  value: string | null;
  selectedName: string | null;
  onChange: (guestId: string | null, guestName: string | null) => void;
  onCreateNew: () => void;
  error?: string;
}

export function GuestCombobox({
  value,
  selectedName,
  onChange,
  onCreateNew,
  error,
}: GuestComboboxProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GuestResult[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const doSearch = useCallback(async (q: string) => {
    if (q.length < 2) {
      setResults([]);
      return;
    }
    setLoading(true);
    const data = await searchGuestsAction(q);
    setResults(data);
    setLoading(false);
  }, []);

  function handleQueryChange(q: string) {
    setQuery(q);
    setOpen(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => doSearch(q), 300);
  }

  function handleSelect(guest: GuestResult) {
    onChange(guest.id, guest.name);
    setQuery("");
    setOpen(false);
  }

  function handleClear() {
    onChange(null, null);
    setQuery("");
  }

  // Show selected state
  if (value && selectedName) {
    return (
      <div>
        <label className="small-caps mb-1 block text-sm font-medium text-text-secondary">
          Guest
        </label>
        <div className="flex items-center gap-2 rounded-[2px] border border-river-rock/20 bg-parchment px-3 py-2">
          <span className="flex-1 text-sm font-medium text-text-primary">
            {selectedName}
          </span>
          <button
            type="button"
            onClick={handleClear}
            className="rounded-[2px] p-0.5 text-text-secondary hover:text-text-primary"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
        {error && <p className="mt-1 text-xs text-danger">{error}</p>}
      </div>
    );
  }

  return (
    <div ref={ref} className="relative">
      <label className="small-caps mb-1 block text-sm font-medium text-text-secondary">
        Guest
      </label>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" strokeWidth={1.5} />
        <input
          type="text"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          onFocus={() => query.length >= 2 && setOpen(true)}
          placeholder="Search guests by name or email..."
          className={cn(
            "w-full rounded-[2px] border bg-parchment py-2 pl-9 pr-3 text-sm text-text-primary placeholder:text-text-secondary/50 transition-colors focus:border-aged-gold focus:outline-none focus:ring-1 focus:ring-aged-gold",
            error ? "border-danger" : "border-river-rock/20",
          )}
        />
      </div>
      {error && <p className="mt-1 text-xs text-danger">{error}</p>}

      {open && (
        <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-60 overflow-y-auto rounded-[2px] border border-river-rock/20 bg-parchment shadow-md">
          {loading && (
            <p className="px-3 py-2 text-sm text-text-secondary">
              Searching...
            </p>
          )}

          {!loading && query.length >= 2 && results.length === 0 && (
            <p className="px-3 py-2 text-sm text-text-secondary">
              No guests found
            </p>
          )}

          {!loading &&
            results.map((guest) => (
              <button
                key={guest.id}
                type="button"
                onClick={() => handleSelect(guest)}
                className="flex w-full items-start gap-2 px-3 py-2 text-left transition-colors hover:bg-linen"
              >
                <div>
                  <p className="text-sm font-medium text-text-primary">
                    {guest.name}
                  </p>
                  {guest.email && (
                    <p className="text-xs text-text-secondary">
                      {guest.email}
                    </p>
                  )}
                </div>
              </button>
            ))}

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onCreateNew();
            }}
            className="flex w-full items-center gap-2 border-t border-river-rock/10 px-3 py-2 text-left text-sm text-aged-gold transition-colors hover:bg-linen"
          >
            <UserPlus className="h-4 w-4" strokeWidth={1.5} />
            Create New Guest
          </button>
        </div>
      )}
    </div>
  );
}
