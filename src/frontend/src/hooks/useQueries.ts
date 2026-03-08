import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BloodType, type Donor, type Lab } from "../backend.d";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";

// ── Search Donors ───────────────────────────────────────────
export function useSearchDonors(
  bloodGroup: BloodType | null,
  city: string | null,
) {
  const { actor, isFetching } = useActor();
  return useQuery<Donor[]>({
    queryKey: ["searchDonors", bloodGroup, city],
    queryFn: async () => {
      if (!actor) return [];
      return actor.searchDonors(bloodGroup, city);
    },
    enabled: !!actor && !isFetching,
    staleTime: 30_000,
  });
}

// ── Search Labs ─────────────────────────────────────────────
export function useSearchLabs(
  bloodGroup: BloodType | null,
  city: string | null,
) {
  const { actor, isFetching } = useActor();
  return useQuery<Lab[]>({
    queryKey: ["searchLabs", bloodGroup, city],
    queryFn: async () => {
      if (!actor) return [];
      return actor.searchLabs(bloodGroup, city);
    },
    enabled: !!actor && !isFetching,
    staleTime: 30_000,
  });
}

// ── Register Donor ──────────────────────────────────────────
export function useRegisterDonor() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      name: string;
      bloodGroup: BloodType;
      city: string;
      phoneNumber: string;
      isAvailable: boolean;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.registerDonor(
        params.name,
        params.bloodGroup,
        params.city,
        params.phoneNumber,
        params.isAvailable,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["searchDonors"] });
    },
  });
}

// ── Register Lab ────────────────────────────────────────────
export function useRegisterLab() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      name: string;
      city: string;
      phoneNumber: string;
      availableBloodGroups: BloodType[];
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.registerLab(
        params.name,
        params.city,
        params.phoneNumber,
        params.availableBloodGroups,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["searchLabs"] });
    },
  });
}

// ── My Donors (logged-in user) ──────────────────────────────
export function useMyDonors() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery<Donor[]>({
    queryKey: ["myDonors", identity?.getPrincipal().toText()],
    queryFn: async () => {
      if (!actor || !identity) return [];
      const all = await actor.getAllDonors();
      const myPrincipal = identity.getPrincipal().toText();
      return all.filter((d) => d.owner.toText() === myPrincipal);
    },
    enabled: !!actor && !isFetching && !!identity,
    staleTime: 15_000,
  });
}

// ── Update Donor Availability ────────────────────────────────
export function useUpdateDonorAvailability() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      donorId,
      isAvailable,
    }: {
      donorId: bigint;
      isAvailable: boolean;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateDonorAvailability(donorId, isAvailable);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myDonors"] });
      queryClient.invalidateQueries({ queryKey: ["searchDonors"] });
    },
  });
}

export { BloodType };
