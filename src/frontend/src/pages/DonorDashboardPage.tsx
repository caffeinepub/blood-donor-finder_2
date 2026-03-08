import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Link } from "@tanstack/react-router";
import {
  CheckCircle2,
  Droplets,
  Lock,
  LogIn,
  MapPin,
  Phone,
  UserPlus,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Donor } from "../backend.d";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useMyDonors, useUpdateDonorAvailability } from "../hooks/useQueries";
import { getBloodTypeLabel } from "../utils/bloodTypes";

// Blood group badge color mapping
const BLOOD_GROUP_COLORS: Record<string, string> = {
  APlus: "bg-red-100 text-red-700 border-red-200",
  AMinus: "bg-red-50 text-red-600 border-red-100",
  BPlus: "bg-orange-100 text-orange-700 border-orange-200",
  BMinus: "bg-orange-50 text-orange-600 border-orange-100",
  ABPlus: "bg-purple-100 text-purple-700 border-purple-200",
  ABMinus: "bg-purple-50 text-purple-600 border-purple-100",
  OPlus: "bg-crimson/10 text-primary border-primary/20",
  OMinus: "bg-rose-50 text-rose-600 border-rose-100",
};

function BloodBadge({ bloodGroup }: { bloodGroup: string }) {
  const colorClass =
    BLOOD_GROUP_COLORS[bloodGroup] ??
    "bg-muted text-muted-foreground border-border";
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-sm font-display font-bold border ${colorClass}`}
    >
      {getBloodTypeLabel(bloodGroup as Parameters<typeof getBloodTypeLabel>[0])}
    </span>
  );
}

function DonorCard({
  donor,
  index,
  onToggle,
  isUpdating,
}: {
  donor: Donor;
  index: number;
  onToggle: (donorId: bigint, isAvailable: boolean) => void;
  isUpdating: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.07 }}
      data-ocid={`dashboard.donor_card.${index + 1}`}
    >
      <Card className="border border-border shadow-sm hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 blood-gradient rounded-xl flex items-center justify-center shadow-crimson flex-shrink-0">
                <Droplets className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <CardTitle className="font-display text-base font-semibold text-foreground truncate">
                  {donor.name}
                </CardTitle>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <BloodBadge bloodGroup={donor.bloodGroup} />
                </div>
              </div>
            </div>

            {/* Availability toggle */}
            <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
              <Switch
                checked={donor.isAvailable}
                onCheckedChange={(checked) => onToggle(donor.id, checked)}
                disabled={isUpdating}
                className="data-[state=checked]:bg-emerald-500"
                data-ocid={`dashboard.availability_toggle.${index + 1}`}
              />
              <span
                className={`text-xs font-medium ${
                  donor.isAvailable
                    ? "text-emerald-600"
                    : "text-muted-foreground"
                }`}
              >
                {donor.isAvailable ? (
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Available
                  </span>
                ) : (
                  <span className="flex items-center gap-1">
                    <XCircle className="w-3 h-3" /> Unavailable
                  </span>
                )}
              </span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-0">
          <div className="flex flex-col gap-1.5 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
              <span>{donor.city}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 flex-shrink-0" />
              <span>{donor.phoneNumber}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4" data-ocid="dashboard.loading_state">
      {[1, 2, 3].map((i) => (
        <Card key={i} className="border border-border">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <Skeleton className="w-10 h-10 rounded-xl" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-5 w-10 rounded-md" />
                </div>
              </div>
              <Skeleton className="h-6 w-11 rounded-full" />
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-1.5">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-3.5 w-32" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function DonorDashboardPage() {
  const { identity, login, isInitializing, isLoggingIn } =
    useInternetIdentity();

  const isLoggedIn =
    identity !== undefined && !identity.getPrincipal().isAnonymous();

  const { data: myDonors = [], isLoading: isDonorsLoading } = useMyDonors();
  const { mutate: updateAvailability, isPending: isUpdating } =
    useUpdateDonorAvailability();

  // Track which donor id is currently being updated for per-card loading
  const [updatingDonorId, setUpdatingDonorId] = useState<bigint | null>(null);

  const handleToggle = (donorId: bigint, isAvailable: boolean) => {
    setUpdatingDonorId(donorId);
    updateAvailability(
      { donorId, isAvailable },
      {
        onSuccess: () => {
          toast.success(
            isAvailable
              ? "You are now marked as available"
              : "You are now marked as unavailable",
          );
          setUpdatingDonorId(null);
        },
        onError: () => {
          toast.error("Failed to update availability. Please try again.");
          setUpdatingDonorId(null);
        },
      },
    );
  };

  return (
    <div className="min-h-screen flex flex-col" data-ocid="dashboard.page">
      <Header />

      <main className="flex-1 py-10 px-4">
        <div className="container mx-auto max-w-2xl">
          <AnimatePresence mode="wait">
            {/* Initializing */}
            {isInitializing && (
              <motion.div
                key="initializing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="mb-8">
                  <Skeleton className="h-8 w-48 mb-2" />
                  <Skeleton className="h-4 w-64" />
                </div>
                <LoadingSkeleton />
              </motion.div>
            )}

            {/* Not logged in */}
            {!isInitializing && !isLoggedIn && (
              <motion.div
                key="not-logged-in"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className="flex items-center justify-center min-h-[60vh]"
              >
                <Card className="w-full max-w-md mx-auto border border-border shadow-card text-center">
                  <CardContent className="pt-12 pb-10 px-8">
                    <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-6">
                      <Lock className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <h2 className="font-display text-2xl font-semibold text-foreground mb-3">
                      Donor Dashboard
                    </h2>
                    <p className="text-muted-foreground mb-8 leading-relaxed">
                      Log in to view and manage your donor profile, and update
                      your availability status in real time.
                    </p>
                    <Button
                      onClick={() => login()}
                      disabled={isLoggingIn}
                      className="w-full h-11 blood-gradient text-white border-0 shadow-crimson hover:opacity-90 transition-opacity font-semibold gap-2"
                      data-ocid="dashboard.login_button"
                    >
                      {isLoggingIn ? (
                        <>
                          <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                          Signing in…
                        </>
                      ) : (
                        <>
                          <LogIn className="w-4 h-4" />
                          Log in with Internet Identity
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Logged in — loading donors */}
            {!isInitializing && isLoggedIn && isDonorsLoading && (
              <motion.div
                key="loading-donors"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="mb-8">
                  <h1 className="font-display text-2xl font-semibold text-foreground mb-1">
                    My Donor Profile
                  </h1>
                  <p className="text-muted-foreground text-sm">
                    Loading your registered donor entries…
                  </p>
                </div>
                <LoadingSkeleton />
              </motion.div>
            )}

            {/* Logged in — no donors */}
            {!isInitializing &&
              isLoggedIn &&
              !isDonorsLoading &&
              myDonors.length === 0 && (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="flex items-center justify-center min-h-[60vh]"
                >
                  <Card
                    className="w-full max-w-md mx-auto border border-border shadow-card text-center"
                    data-ocid="dashboard.empty_state"
                  >
                    <CardContent className="pt-12 pb-10 px-8">
                      <div className="w-16 h-16 bg-accent/60 rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <Droplets className="w-8 h-8 text-primary" />
                      </div>
                      <h2 className="font-display text-xl font-semibold text-foreground mb-3">
                        No Donor Profile Yet
                      </h2>
                      <p className="text-muted-foreground mb-8 leading-relaxed">
                        You haven't registered as a donor yet. Sign up to help
                        connect patients with life-saving blood.
                      </p>
                      <Button
                        asChild
                        className="w-full h-11 blood-gradient text-white border-0 shadow-crimson hover:opacity-90 transition-opacity font-semibold gap-2"
                        data-ocid="dashboard.register_button"
                      >
                        <Link to="/register/donor">
                          <UserPlus className="w-4 h-4" />
                          Register as Donor
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

            {/* Logged in — donors list */}
            {!isInitializing &&
              isLoggedIn &&
              !isDonorsLoading &&
              myDonors.length > 0 && (
                <motion.div
                  key="donors-list"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* Page header */}
                  <div className="mb-8">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 blood-gradient rounded-lg flex items-center justify-center shadow-crimson">
                        <Droplets className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h1 className="font-display text-2xl font-semibold text-foreground leading-tight">
                          My Donor Profile
                        </h1>
                        <p className="text-sm text-muted-foreground">
                          Toggle your availability status anytime
                        </p>
                      </div>
                    </div>
                    <div className="bg-accent/50 border border-accent rounded-lg px-4 py-3 flex items-start gap-2.5 mt-4">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-foreground/80">
                        You have{" "}
                        <strong>
                          {myDonors.length} donor profile
                          {myDonors.length !== 1 ? "s" : ""}
                        </strong>{" "}
                        registered.{" "}
                        {myDonors.filter((d) => d.isAvailable).length > 0
                          ? `${myDonors.filter((d) => d.isAvailable).length} currently available.`
                          : "None currently available."}
                      </p>
                    </div>
                  </div>

                  {/* Donor cards */}
                  <div className="space-y-4">
                    {myDonors.map((donor, i) => (
                      <DonorCard
                        key={String(donor.id)}
                        donor={donor}
                        index={i}
                        onToggle={handleToggle}
                        isUpdating={isUpdating && updatingDonorId === donor.id}
                      />
                    ))}
                  </div>

                  {/* Register another CTA */}
                  <div className="mt-8 pt-6 border-t border-border flex justify-center">
                    <Button
                      asChild
                      variant="outline"
                      className="gap-2"
                      data-ocid="dashboard.register_button"
                    >
                      <Link to="/register/donor">
                        <UserPlus className="w-4 h-4" />
                        Register Another Donor Profile
                      </Link>
                    </Button>
                  </div>
                </motion.div>
              )}
          </AnimatePresence>
        </div>
      </main>

      <Footer />
    </div>
  );
}
