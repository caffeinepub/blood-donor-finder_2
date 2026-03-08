import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  Loader2,
  MapPin,
  Phone,
  User,
  UserPlus,
} from "lucide-react";
import { motion } from "motion/react";
import type { Variants } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { BloodType } from "../backend.d";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import { useRegisterDonor } from "../hooks/useQueries";
import { ALL_BLOOD_TYPES, getBloodTypeLabel } from "../utils/bloodTypes";

const fieldVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4 },
  }),
};

export function RegisterDonorPage() {
  const [name, setName] = useState("");
  const [bloodGroup, setBloodGroup] = useState<BloodType | "">("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);

  const { mutate, isPending } = useRegisterDonor();

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "Full name is required";
    if (!bloodGroup) errs.bloodGroup = "Please select a blood group";
    if (!city.trim()) errs.city = "City is required";
    if (!phone.trim()) errs.phone = "Phone number is required";
    else if (!/^\+?[\d\s\-()]{7,}$/.test(phone.trim()))
      errs.phone = "Enter a valid phone number";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !bloodGroup) return;

    mutate(
      {
        name: name.trim(),
        bloodGroup: bloodGroup as BloodType,
        city: city.trim(),
        phoneNumber: phone.trim(),
        isAvailable,
      },
      {
        onSuccess: () => setSuccess(true),
        onError: (err) => {
          toast.error("Registration failed. Please try again.");
          console.error(err);
        },
      },
    );
  };

  if (success) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center py-16 px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="bg-card border border-border rounded-2xl shadow-card p-8 max-w-md w-full text-center"
          >
            <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-8 h-8 text-emerald-600" />
            </div>
            <h2 className="font-display text-2xl font-semibold text-foreground mb-3">
              You're Registered!
            </h2>
            <p className="text-muted-foreground mb-2">
              Thank you, <strong className="text-foreground">{name}</strong>!
              You are now listed as a blood donor.
            </p>
            <p className="text-sm text-muted-foreground mb-8">
              Patients in <strong>{city}</strong> who need{" "}
              <strong>
                {bloodGroup ? getBloodTypeLabel(bloodGroup as BloodType) : ""}
              </strong>{" "}
              blood can now find you.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                asChild
                className="flex-1 blood-gradient text-white border-0 shadow-crimson"
              >
                <Link to="/">Search Donors</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setSuccess(false);
                  setName("");
                  setBloodGroup("");
                  setCity("");
                  setPhone("");
                  setIsAvailable(true);
                }}
              >
                <Link to="/register/donor">Register Another</Link>
              </Button>
            </div>
          </motion.div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-10 px-4">
        <div className="container mx-auto max-w-xl">
          {/* Back link */}
          <Button
            asChild
            variant="ghost"
            className="text-muted-foreground hover:text-foreground mb-6 -ml-2"
          >
            <Link to="/">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Link>
          </Button>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-8"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 blood-gradient rounded-lg flex items-center justify-center shadow-crimson">
                <UserPlus className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-display text-2xl font-semibold text-foreground">
                  Register as Donor
                </h1>
                <p className="text-sm text-muted-foreground">
                  Help save lives by donating blood
                </p>
              </div>
            </div>
            <div className="bg-accent/60 border border-accent rounded-lg px-4 py-3 flex items-start gap-2.5 mt-4">
              <Heart className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
              <p className="text-sm text-foreground/80">
                Every donor registration can help save up to 3 lives. Your
                information will be visible to people searching for blood in
                your city.
              </p>
            </div>
          </motion.div>

          {/* Form */}
          <motion.form
            onSubmit={handleSubmit}
            initial="hidden"
            animate="visible"
            className="bg-card border border-border rounded-2xl shadow-card p-6 sm:p-8 space-y-6"
          >
            {/* Full Name */}
            <motion.div
              custom={0}
              variants={fieldVariants}
              className="space-y-2"
            >
              <Label htmlFor="donor-name" className="font-semibold text-sm">
                Full Name <span className="text-primary">*</span>
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="donor-name"
                  placeholder="e.g. Ahmed Khan"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setErrors((p) => ({ ...p, name: "" }));
                  }}
                  className={`pl-10 h-11 ${errors.name ? "border-destructive" : ""}`}
                  data-ocid="donor_form.input"
                />
              </div>
              {errors.name && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="donor_form.error_state"
                >
                  {errors.name}
                </p>
              )}
            </motion.div>

            {/* Blood Group */}
            <motion.div
              custom={1}
              variants={fieldVariants}
              className="space-y-2"
            >
              <Label
                htmlFor="donor-blood-group"
                className="font-semibold text-sm"
              >
                Blood Group <span className="text-primary">*</span>
              </Label>
              <Select
                value={bloodGroup}
                onValueChange={(v) => {
                  setBloodGroup(v as BloodType);
                  setErrors((p) => ({ ...p, bloodGroup: "" }));
                }}
              >
                <SelectTrigger
                  id="donor-blood-group"
                  className={`h-11 ${errors.bloodGroup ? "border-destructive" : ""}`}
                  data-ocid="donor_form.select"
                >
                  <SelectValue placeholder="Select your blood group" />
                </SelectTrigger>
                <SelectContent>
                  {ALL_BLOOD_TYPES.map((bt) => (
                    <SelectItem key={bt} value={bt}>
                      {getBloodTypeLabel(bt)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.bloodGroup && (
                <p className="text-xs text-destructive">{errors.bloodGroup}</p>
              )}
            </motion.div>

            {/* City */}
            <motion.div
              custom={2}
              variants={fieldVariants}
              className="space-y-2"
            >
              <Label htmlFor="donor-city" className="font-semibold text-sm">
                City <span className="text-primary">*</span>
              </Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="donor-city"
                  placeholder="e.g. Mumbai"
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                    setErrors((p) => ({ ...p, city: "" }));
                  }}
                  className={`pl-10 h-11 ${errors.city ? "border-destructive" : ""}`}
                />
              </div>
              {errors.city && (
                <p className="text-xs text-destructive">{errors.city}</p>
              )}
            </motion.div>

            {/* Phone */}
            <motion.div
              custom={3}
              variants={fieldVariants}
              className="space-y-2"
            >
              <Label htmlFor="donor-phone" className="font-semibold text-sm">
                Phone Number <span className="text-primary">*</span>
              </Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="donor-phone"
                  type="tel"
                  placeholder="e.g. +91 98765 43210"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setErrors((p) => ({ ...p, phone: "" }));
                  }}
                  className={`pl-10 h-11 ${errors.phone ? "border-destructive" : ""}`}
                />
              </div>
              {errors.phone && (
                <p className="text-xs text-destructive">{errors.phone}</p>
              )}
            </motion.div>

            {/* Availability */}
            <motion.div custom={4} variants={fieldVariants}>
              <div className="flex items-center justify-between gap-4 bg-secondary rounded-xl p-4">
                <div>
                  <p className="font-semibold text-sm text-foreground">
                    Currently available to donate
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Toggle off if you recently donated or are unavailable
                  </p>
                </div>
                <Switch
                  checked={isAvailable}
                  onCheckedChange={setIsAvailable}
                  className="data-[state=checked]:bg-emerald-500"
                />
              </div>
            </motion.div>

            {/* Submit */}
            <motion.div custom={5} variants={fieldVariants} className="pt-2">
              <Button
                type="submit"
                disabled={isPending}
                className="w-full h-12 blood-gradient text-white border-0 shadow-crimson hover:opacity-90 transition-opacity font-semibold text-base"
                data-ocid="donor_form.submit_button"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Registering…
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4 mr-2" />
                    Register as Donor
                  </>
                )}
              </Button>
            </motion.div>
          </motion.form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
