import { cn } from "@/lib/utils";
import { BloodType } from "../backend.d";
import { getBloodTypeLabel } from "../utils/bloodTypes";

const BLOOD_TYPE_COLORS: Record<BloodType, string> = {
  [BloodType.APlus]: "bg-red-100 text-red-800 ring-red-200",
  [BloodType.AMinus]: "bg-red-50 text-red-700 ring-red-100",
  [BloodType.BPlus]: "bg-orange-100 text-orange-800 ring-orange-200",
  [BloodType.BMinus]: "bg-orange-50 text-orange-700 ring-orange-100",
  [BloodType.ABPlus]: "bg-purple-100 text-purple-800 ring-purple-200",
  [BloodType.ABMinus]: "bg-purple-50 text-purple-700 ring-purple-100",
  [BloodType.OPlus]: "bg-blue-100 text-blue-800 ring-blue-200",
  [BloodType.OMinus]: "bg-blue-50 text-blue-700 ring-blue-100",
};

interface BloodTypeBadgeProps {
  type: BloodType;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function BloodTypeBadge({
  type,
  size = "md",
  className,
}: BloodTypeBadgeProps) {
  const colors =
    BLOOD_TYPE_COLORS[type] ?? "bg-gray-100 text-gray-700 ring-gray-200";
  return (
    <span
      className={cn(
        "inline-flex items-center font-bold font-display rounded ring-1",
        size === "sm" && "px-1.5 py-0.5 text-xs",
        size === "md" && "px-2.5 py-1 text-sm",
        size === "lg" && "px-3.5 py-1.5 text-base",
        colors,
        className,
      )}
    >
      {getBloodTypeLabel(type)}
    </span>
  );
}
