import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Droplets,
  FlaskConical,
  Loader2,
  MapPin,
  Phone,
} from "lucide-react";
import { motion } from "motion/react";
import type { Variants } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { BloodType } from "../backend.d";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import { useRegisterLab } from "../hooks/useQueries";
import { ALL_BLOOD_TYPES, getBloodTypeLabel } from "../utils/bloodTypes";

const fieldVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4 },
  }),
};

export function RegisterLabPage() {
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedBloodGroups, setSelectedBloodGroups] = useState<BloodType[]>(
    [],
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);

  const { mutate, isPending } = useRegisterLab();

  const toggleBloodGroup = (bt: BloodType) => {
    setSelectedBloodGroups((prev) =>
      prev.includes(bt) ? prev.filter((b) => b !== bt) : [...prev, bt],
    );
    setErrors((p) => ({ ...p, bloodGroups: "" }));
  };

  const toggleAll = () => {
    if (selectedBloodGroups.length === ALL_BLOOD_TYPES.length) {
      setSelectedBloodGroups([]);
    } else {
      setSelectedBloodGroups([...ALL_BLOOD_TYPES]);
    }
    setErrors((p) => ({ ...p, bloodGroups: "" }));
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "Lab name is required";
    if (!city.trim()) errs.city = "City is required";
    if (!phone.trim()) errs.phone = "Phone number is required";
    else if (!/^\+?[\d\s\-()]{7,}$/.test(phone.trim()))
      errs.phone = "Enter a valid phone number";
    if (selectedBloodGroups.length === 0)
      errs.bloodGroups = "Select at least one blood group";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    mutate(
      {
        name: name.trim(),
        city: city.trim(),
        phoneNumber: phone.trim(),
        availableBloodGroups: selectedBloodGroups,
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
              Lab Registered!
            </h2>
            <p className="text-muted-foreground mb-2">
              <strong className="text-foreground">{name}</strong> has been added
              to our network.
            </p>
            <p className="text-sm text-muted-foreground mb-2">
              Located in <strong>{city}</strong> · {selectedBloodGroups.length}{" "}
              blood group(s) listed
            </p>
            <div className="flex flex-wrap justify-center gap-1.5 mb-8">
              {selectedBloodGroups.map((bt) => (
                <span
                  key={bt}
                  className="px-2 py-0.5 bg-accent text-accent-foreground rounded text-xs font-bold font-display"
                >
                  {getBloodTypeLabel(bt)}
                </span>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                asChild
                className="flex-1 blood-gradient text-white border-0 shadow-crimson"
              >
                <Link to="/">Find Donors</Link>
              </Button>
              <Button asChild variant="outline" className="flex-1">
                <Link to="/register/lab">Register Another Lab</Link>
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
              <div className="w-10 h-10 bg-gradient-to-br from-violet-600 to-indigo-700 rounded-lg flex items-center justify-center shadow-md">
                <FlaskConical className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-display text-2xl font-semibold text-foreground">
                  Register a Lab
                </h1>
                <p className="text-sm text-muted-foreground">
                  List your blood bank or diagnostic lab
                </p>
              </div>
            </div>
            <div className="bg-indigo-50 border border-indigo-100 rounded-lg px-4 py-3 flex items-start gap-2.5 mt-4">
              <Droplets className="w-4 h-4 text-indigo-600 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-foreground/80">
                Registered labs appear in search results so patients can quickly
                find the blood they need. Your contact details will be publicly
                visible.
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
            {/* Lab Name */}
            <motion.div
              custom={0}
              variants={fieldVariants}
              className="space-y-2"
            >
              <Label htmlFor="lab-name" className="font-semibold text-sm">
                Lab / Hospital Name <span className="text-primary">*</span>
              </Label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="lab-name"
                  placeholder="e.g. City Blood Bank"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setErrors((p) => ({ ...p, name: "" }));
                  }}
                  className={`pl-10 h-11 ${errors.name ? "border-destructive" : ""}`}
                  data-ocid="lab_form.input"
                />
              </div>
              {errors.name && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="lab_form.error_state"
                >
                  {errors.name}
                </p>
              )}
            </motion.div>

            {/* City */}
            <motion.div
              custom={1}
              variants={fieldVariants}
              className="space-y-2"
            >
              <Label htmlFor="lab-city" className="font-semibold text-sm">
                City <span className="text-primary">*</span>
              </Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="lab-city"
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
              custom={2}
              variants={fieldVariants}
              className="space-y-2"
            >
              <Label htmlFor="lab-phone" className="font-semibold text-sm">
                Phone Number <span className="text-primary">*</span>
              </Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="lab-phone"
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

            {/* Available Blood Groups */}
            <motion.div
              custom={3}
              variants={fieldVariants}
              className="space-y-3"
            >
              <div className="flex items-center justify-between">
                <Label className="font-semibold text-sm">
                  Available Blood Groups <span className="text-primary">*</span>
                </Label>
                <button
                  type="button"
                  onClick={toggleAll}
                  className="text-xs text-primary hover:underline font-medium"
                >
                  {selectedBloodGroups.length === ALL_BLOOD_TYPES.length
                    ? "Deselect all"
                    : "Select all"}
                </button>
              </div>

              <div
                className={`grid grid-cols-2 sm:grid-cols-4 gap-2 p-4 rounded-xl border ${errors.bloodGroups ? "border-destructive bg-red-50/50" : "border-border bg-secondary/40"}`}
              >
                {ALL_BLOOD_TYPES.map((bt) => {
                  const checked = selectedBloodGroups.includes(bt);
                  return (
                    <Label
                      key={bt}
                      htmlFor={`blood-${bt}`}
                      className={`flex items-center gap-2.5 p-2.5 rounded-lg cursor-pointer transition-colors select-none font-normal ${
                        checked
                          ? "bg-accent ring-1 ring-primary/20"
                          : "hover:bg-secondary"
                      }`}
                    >
                      <Checkbox
                        id={`blood-${bt}`}
                        checked={checked}
                        onCheckedChange={() => toggleBloodGroup(bt)}
                        className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                      />
                      <span className="font-display font-bold text-sm text-foreground">
                        {getBloodTypeLabel(bt)}
                      </span>
                    </Label>
                  );
                })}
              </div>

              {errors.bloodGroups && (
                <p className="text-xs text-destructive">{errors.bloodGroups}</p>
              )}

              {selectedBloodGroups.length > 0 && (
                <p className="text-xs text-muted-foreground">
                  {selectedBloodGroups.length} blood group(s) selected:{" "}
                  <span className="font-medium text-foreground">
                    {selectedBloodGroups.map(getBloodTypeLabel).join(", ")}
                  </span>
                </p>
              )}
            </motion.div>

            {/* Submit */}
            <motion.div custom={4} variants={fieldVariants} className="pt-2">
              <Button
                type="submit"
                disabled={isPending}
                className="w-full h-12 bg-gradient-to-r from-violet-600 to-indigo-700 text-white border-0 shadow-md hover:opacity-90 transition-opacity font-semibold text-base"
                data-ocid="lab_form.submit_button"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Registering Lab…
                  </>
                ) : (
                  <>
                    <FlaskConical className="w-4 h-4 mr-2" />
                    Register Lab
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
