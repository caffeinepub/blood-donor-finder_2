import { BloodType } from "../backend.d";

export const BLOOD_TYPE_LABELS: Record<BloodType, string> = {
  [BloodType.APlus]: "A+",
  [BloodType.AMinus]: "A-",
  [BloodType.BPlus]: "B+",
  [BloodType.BMinus]: "B-",
  [BloodType.ABPlus]: "AB+",
  [BloodType.ABMinus]: "AB-",
  [BloodType.OPlus]: "O+",
  [BloodType.OMinus]: "O-",
};

export const ALL_BLOOD_TYPES: BloodType[] = [
  BloodType.APlus,
  BloodType.AMinus,
  BloodType.BPlus,
  BloodType.BMinus,
  BloodType.ABPlus,
  BloodType.ABMinus,
  BloodType.OPlus,
  BloodType.OMinus,
];

export function getBloodTypeLabel(bt: BloodType): string {
  return BLOOD_TYPE_LABELS[bt] ?? String(bt);
}

export function parseBloodTypeFromString(s: string): BloodType | null {
  const found = Object.entries(BLOOD_TYPE_LABELS).find(
    ([, label]) => label === s,
  );
  if (found) return found[0] as BloodType;
  // Also try matching by enum key directly
  if (Object.values(BloodType).includes(s as BloodType)) return s as BloodType;
  return null;
}
