import { cn } from "@/lib/utils";

interface AvailabilityBadgeProps {
  available: boolean;
  className?: string;
}

export function AvailabilityBadge({
  available,
  className,
}: AvailabilityBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold",
        available
          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
          : "bg-red-50 text-red-600 ring-1 ring-red-200",
        className,
      )}
    >
      <span
        className={cn(
          "w-1.5 h-1.5 rounded-full",
          available ? "bg-emerald-500 animate-pulse-soft" : "bg-red-400",
        )}
      />
      {available ? "Available" : "Unavailable"}
    </span>
  );
}
