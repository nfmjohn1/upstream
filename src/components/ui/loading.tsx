import { cn } from "@/lib/utils/cn";

export function LoadingSpinner({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center py-12", className)}>
      <div className="relative h-10 w-10">
        {/* Fly rod casting animation — a thin arc that sweeps */}
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-river-rock/20 border-t-aged-gold" />
        <div className="absolute inset-2 animate-spin rounded-full border-2 border-river-rock/10 border-t-copper" style={{ animationDirection: "reverse", animationDuration: "1.5s" }} />
      </div>
    </div>
  );
}

export function PageLoading() {
  return (
    <div className="flex h-[60vh] items-center justify-center">
      <div className="text-center">
        <LoadingSpinner />
        <p className="small-caps mt-4 text-sm text-text-secondary">Loading...</p>
      </div>
    </div>
  );
}
