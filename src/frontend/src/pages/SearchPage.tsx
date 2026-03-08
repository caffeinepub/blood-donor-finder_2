import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import {
  ArrowLeft,
  Droplets,
  FlaskConical,
  Loader2,
  MapPin,
  Phone,
  SearchX,
  User,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { Variants } from "motion/react";
import type { BloodType, Donor, Lab } from "../backend.d";
import { AvailabilityBadge } from "../components/AvailabilityBadge";
import { BloodTypeBadge } from "../components/BloodTypeBadge";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import { useSearchDonors, useSearchLabs } from "../hooks/useQueries";
import { ALL_BLOOD_TYPES, getBloodTypeLabel } from "../utils/bloodTypes";

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: "easeOut" as const },
  }),
};

function DonorCard({ donor, index }: { donor: Donor; index: number }) {
  return (
    <motion.div
      custom={index}
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      className="bg-card border border-border rounded-xl p-5 shadow-card card-hover"
      data-ocid={`search.item.${index + 1}`}
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center flex-shrink-0">
            <User className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-foreground text-lg leading-tight">
              {donor.name}
            </h3>
            <div className="flex items-center gap-1 text-sm text-muted-foreground mt-0.5">
              <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
              <span>{donor.city || "Location not specified"}</span>
            </div>
          </div>
        </div>
        <BloodTypeBadge type={donor.bloodGroup} size="lg" />
      </div>

      <div className="flex items-center justify-between gap-3 pt-4 border-t border-border">
        <a
          href={`tel:${donor.phoneNumber}`}
          className="flex items-center gap-1.5 text-sm font-medium text-foreground hover:text-primary transition-colors"
        >
          <Phone className="w-4 h-4 text-muted-foreground" />
          {donor.phoneNumber}
        </a>
        <AvailabilityBadge available={donor.isAvailable} />
      </div>
    </motion.div>
  );
}

function LabCard({ lab, index }: { lab: Lab; index: number }) {
  return (
    <motion.div
      custom={index}
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      className="bg-card border border-border rounded-xl p-5 shadow-card card-hover"
      data-ocid={`search.item.${index + 1}`}
    >
      <div className="flex items-start gap-3 mb-4">
        <div className="w-10 h-10 bg-gradient-to-br from-violet-100 to-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
          <FlaskConical className="w-5 h-5 text-indigo-600" />
        </div>
        <div>
          <h3 className="font-display font-semibold text-foreground text-lg leading-tight">
            {lab.name}
          </h3>
          <div className="flex items-center gap-1 text-sm text-muted-foreground mt-0.5">
            <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
            <span>{lab.city || "Location not specified"}</span>
          </div>
        </div>
      </div>

      {lab.availableBloodGroups.length > 0 && (
        <div className="mb-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
            Available Blood Groups
          </p>
          <div className="flex flex-wrap gap-1.5">
            {lab.availableBloodGroups.map((bt) => (
              <BloodTypeBadge key={bt} type={bt} size="sm" />
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-1.5 text-sm font-medium text-foreground pt-4 border-t border-border">
        <Phone className="w-4 h-4 text-muted-foreground" />
        <a
          href={`tel:${lab.phoneNumber}`}
          className="hover:text-primary transition-colors"
        >
          {lab.phoneNumber}
        </a>
      </div>
    </motion.div>
  );
}

function LoadingGrid() {
  return (
    <div
      className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
      data-ocid="search.loading_state"
    >
      {(["s1", "s2", "s3", "s4", "s5", "s6"] as const).map((key) => (
        <div key={key} className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <Skeleton className="w-10 h-10 rounded-lg" />
              <div>
                <Skeleton className="h-5 w-32 mb-2" />
                <Skeleton className="h-3.5 w-20" />
              </div>
            </div>
            <Skeleton className="h-8 w-12 rounded" />
          </div>
          <div className="flex items-center justify-between pt-4 border-t border-border">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState({ type }: { type: "donor" | "lab" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center justify-center py-20 text-center"
      data-ocid="search.empty_state"
    >
      <div className="w-16 h-16 bg-accent rounded-2xl flex items-center justify-center mb-4">
        <SearchX className="w-8 h-8 text-primary/40" />
      </div>
      <h3 className="font-display text-xl font-semibold text-foreground mb-2">
        No {type === "donor" ? "Donors" : "Labs"} Found
      </h3>
      <p className="text-muted-foreground max-w-sm">
        We couldn't find any {type === "donor" ? "blood donors" : "labs"}{" "}
        matching your criteria. Try broadening your search or removing filters.
      </p>
      <Button asChild variant="outline" className="mt-6">
        <Link to="/">Try Another Search</Link>
      </Button>
    </motion.div>
  );
}

export function SearchPage() {
  const navigate = useNavigate();
  const searchParams = useSearch({ from: "/search" }) as {
    type?: string;
    bloodGroup?: string;
    city?: string;
  };

  const searchType = (searchParams.type as "donor" | "lab") || "donor";
  const bloodGroupParam = searchParams.bloodGroup as BloodType | undefined;
  const cityParam = searchParams.city || null;

  // Only pass valid BloodType values, not "any" placeholder
  const bloodGroupFilter =
    bloodGroupParam && ALL_BLOOD_TYPES.includes(bloodGroupParam)
      ? bloodGroupParam
      : null;

  const donorQuery = useSearchDonors(
    searchType === "donor" ? bloodGroupFilter : null,
    searchType === "donor" ? cityParam : null,
  );
  const labQuery = useSearchLabs(
    searchType === "lab" ? bloodGroupFilter : null,
    searchType === "lab" ? cityParam : null,
  );

  const isLoading =
    searchType === "donor" ? donorQuery.isLoading : labQuery.isLoading;
  const results =
    searchType === "donor" ? (donorQuery.data ?? []) : (labQuery.data ?? []);

  const bloodGroupLabel = bloodGroupFilter
    ? getBloodTypeLabel(bloodGroupFilter)
    : null;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        {/* ── Search Header ──────────────────────────────────── */}
        <div className="blood-gradient py-10">
          <div className="container mx-auto px-4">
            <Button
              variant="ghost"
              onClick={() => navigate({ to: "/" })}
              className="text-white/70 hover:text-white hover:bg-white/10 mb-6 -ml-2"
              data-ocid="search.button"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Search
            </Button>

            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <div className="flex items-center gap-2 text-red-200 text-sm font-medium mb-2">
                  <Droplets className="w-4 h-4" />
                  {searchType === "donor"
                    ? "Blood Donors"
                    : "Blood Banks & Labs"}
                </div>
                <h1 className="text-3xl font-display font-semibold text-white">
                  {searchType === "donor"
                    ? "Available Donors"
                    : "Registered Labs"}
                </h1>

                <div className="flex flex-wrap items-center gap-2 mt-3">
                  {bloodGroupLabel && (
                    <Badge className="bg-white/20 text-white border-0 hover:bg-white/30">
                      Blood Group: {bloodGroupLabel}
                    </Badge>
                  )}
                  {cityParam && (
                    <Badge className="bg-white/20 text-white border-0 hover:bg-white/30">
                      <MapPin className="w-3 h-3 mr-1" />
                      {cityParam}
                    </Badge>
                  )}
                  {!bloodGroupLabel && !cityParam && (
                    <Badge className="bg-white/20 text-white border-0">
                      All results
                    </Badge>
                  )}
                </div>
              </div>

              {!isLoading && results.length > 0 && (
                <div className="bg-white/10 rounded-xl px-5 py-3 text-center">
                  <div className="text-3xl font-display font-bold text-white">
                    {results.length}
                  </div>
                  <div className="text-xs text-white/60 mt-0.5">
                    {searchType === "donor" ? "donors" : "labs"} found
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Results ──────────────────────────────────────── */}
        <div className="container mx-auto px-4 py-10">
          {isLoading ? (
            <LoadingGrid />
          ) : results.length === 0 ? (
            <EmptyState type={searchType} />
          ) : (
            <AnimatePresence>
              <div
                className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
                data-ocid="search.list"
              >
                {searchType === "donor"
                  ? (results as Donor[]).map((donor, i) => (
                      <DonorCard
                        key={String(donor.id)}
                        donor={donor}
                        index={i}
                      />
                    ))
                  : (results as Lab[]).map((lab, i) => (
                      <LabCard key={String(lab.id)} lab={lab} index={i} />
                    ))}
              </div>
            </AnimatePresence>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
