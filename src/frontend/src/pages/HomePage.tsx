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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNavigate } from "@tanstack/react-router";
import {
  ChevronRight,
  Droplets,
  FlaskConical,
  Search,
  UserPlus,
} from "lucide-react";
import { motion } from "motion/react";
import type { Variants } from "motion/react";
import { useState } from "react";
import { BloodType } from "../backend.d";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import { ALL_BLOOD_TYPES, getBloodTypeLabel } from "../utils/bloodTypes";

const STATS = [
  { value: "4.5M+", label: "Lives Saved" },
  { value: "120K+", label: "Registered Donors" },
  { value: "8,200+", label: "Blood Banks" },
  { value: "24/7", label: "Emergency Support" },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.2 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" as const },
  },
};

export function HomePage() {
  const navigate = useNavigate();
  const [searchType, setSearchType] = useState<"donor" | "lab">("donor");
  const [bloodGroup, setBloodGroup] = useState<string>("");
  const [city, setCity] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({
      to: "/search",
      search: {
        type: searchType,
        bloodGroup: bloodGroup && bloodGroup !== "any" ? bloodGroup : undefined,
        city: city.trim() || undefined,
      },
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        {/* ── Hero ──────────────────────────────────────────── */}
        <section className="relative overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage:
                "url(/assets/generated/hero-bg.dim_1600x600.jpg)",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70" />

          {/* Decorative circles */}
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -bottom-12 -left-12 w-64 h-64 rounded-full bg-primary/15 blur-2xl" />

          <div className="relative container mx-auto px-4 pt-16 pb-12">
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="max-w-2xl mx-auto text-center"
            >
              <motion.div
                variants={itemVariants}
                className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-1.5 text-white/80 text-sm font-medium mb-6 ring-1 ring-white/20"
              >
                <Droplets className="w-4 h-4 text-red-300" />
                Connecting Donors. Saving Lives.
              </motion.div>

              <motion.h1
                variants={itemVariants}
                className="text-4xl sm:text-5xl md:text-6xl font-display font-semibold text-white leading-tight mb-4 text-balance"
              >
                Find Blood Donors & <span className="text-red-300">Labs</span>{" "}
                Near You
              </motion.h1>

              <motion.p
                variants={itemVariants}
                className="text-lg text-white/70 mb-10 max-w-lg mx-auto"
              >
                Every second counts. Connect with verified blood donors and
                certified labs in your city instantly.
              </motion.p>

              {/* ── Search Card ─────────────────────────────── */}
              <motion.div
                variants={itemVariants}
                className="bg-card rounded-2xl shadow-2xl p-6 sm:p-8 text-left"
              >
                <Tabs
                  value={searchType}
                  onValueChange={(v) => setSearchType(v as "donor" | "lab")}
                  className="mb-6"
                >
                  <TabsList className="w-full grid grid-cols-2 h-11">
                    <TabsTrigger
                      value="donor"
                      className="text-sm font-medium"
                      data-ocid="home.donor_tab"
                    >
                      <UserPlus className="w-4 h-4 mr-2" />
                      Find Donor
                    </TabsTrigger>
                    <TabsTrigger
                      value="lab"
                      className="text-sm font-medium"
                      data-ocid="home.lab_tab"
                    >
                      <FlaskConical className="w-4 h-4 mr-2" />
                      Find Lab
                    </TabsTrigger>
                  </TabsList>
                </Tabs>

                <form
                  onSubmit={handleSearch}
                  className="flex flex-col sm:flex-row gap-3"
                >
                  <div className="flex-1">
                    <Label
                      htmlFor="blood-group"
                      className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5 block"
                    >
                      Blood Group
                    </Label>
                    <Select value={bloodGroup} onValueChange={setBloodGroup}>
                      <SelectTrigger
                        id="blood-group"
                        className="h-11"
                        data-ocid="home.select"
                      >
                        <SelectValue placeholder="Any blood group" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any">Any blood group</SelectItem>
                        {ALL_BLOOD_TYPES.map((bt) => (
                          <SelectItem key={bt} value={bt}>
                            {getBloodTypeLabel(bt)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex-1">
                    <Label
                      htmlFor="city"
                      className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5 block"
                    >
                      City
                    </Label>
                    <Input
                      id="city"
                      placeholder="Enter city name…"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="h-11"
                      data-ocid="home.search_input"
                    />
                  </div>

                  <div className="flex items-end">
                    <Button
                      type="submit"
                      className="h-11 px-6 w-full sm:w-auto blood-gradient text-white border-0 shadow-crimson hover:opacity-90 transition-opacity font-semibold"
                      data-ocid="home.primary_button"
                    >
                      <Search className="w-4 h-4 mr-2" />
                      Search
                    </Button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          </div>

          {/* ── Stats strip ─────────────────────────────────── */}
          <div className="relative border-t border-white/10">
            <div className="container mx-auto px-4 py-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-2xl mx-auto text-center">
                {STATS.map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 + i * 0.1, duration: 0.4 }}
                  >
                    <div className="text-2xl font-display font-bold text-white">
                      {stat.value}
                    </div>
                    <div className="text-xs text-white/60 mt-0.5">
                      {stat.label}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── How It Works ──────────────────────────────────── */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl font-display font-semibold text-foreground mb-3">
                How It Works
              </h2>
              <p className="text-muted-foreground max-w-md mx-auto">
                Finding or donating blood has never been simpler — three steps
                and you're connected.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              {[
                {
                  step: "01",
                  title: "Select Blood Type",
                  desc: "Choose the required blood group from the dropdown — all 8 types covered.",
                  icon: Droplets,
                },
                {
                  step: "02",
                  title: "Enter Your City",
                  desc: "Type your city to find donors and labs closest to you.",
                  icon: Search,
                },
                {
                  step: "03",
                  title: "Connect Instantly",
                  desc: "View contact details and availability status for donors and labs.",
                  icon: UserPlus,
                },
              ].map((item, i) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15, duration: 0.5 }}
                  className="relative group"
                >
                  <div className="bg-card border border-border rounded-xl p-6 shadow-card card-hover">
                    <div className="text-5xl font-display font-bold text-primary/10 mb-3 leading-none">
                      {item.step}
                    </div>
                    <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center mb-4">
                      <item.icon className="w-5 h-5 text-primary" />
                    </div>
                    <h3 className="font-display text-lg font-semibold text-foreground mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                  {i < 2 && (
                    <div className="hidden md:block absolute top-1/2 -right-4 -translate-y-1/2 z-10">
                      <ChevronRight className="w-5 h-5 text-border" />
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Quick Actions ──────────────────────────────────── */}
        <section className="py-16 blood-gradient-subtle">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-center mb-10"
            >
              <h2 className="text-3xl font-display font-semibold text-foreground mb-3">
                Join the Network
              </h2>
              <p className="text-muted-foreground max-w-sm mx-auto">
                Register as a blood donor or list your lab to help those in
                need.
              </p>
            </motion.div>

            <div className="grid sm:grid-cols-2 gap-6 max-w-2xl mx-auto">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="bg-card border border-border rounded-xl p-7 shadow-card card-hover flex flex-col gap-4"
              >
                <div className="w-12 h-12 blood-gradient rounded-xl flex items-center justify-center shadow-crimson">
                  <UserPlus className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-semibold text-foreground mb-2">
                    Register as Donor
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    List yourself as a blood donor so patients in need can reach
                    you directly. It only takes 2 minutes.
                  </p>
                </div>
                <Button
                  onClick={() => navigate({ to: "/register/donor" })}
                  className="blood-gradient text-white border-0 shadow-crimson hover:opacity-90 transition-opacity font-semibold mt-auto"
                  data-ocid="home.register_donor_button"
                >
                  Become a Donor
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="bg-card border border-border rounded-xl p-7 shadow-card card-hover flex flex-col gap-4"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-violet-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-md">
                  <FlaskConical className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-semibold text-foreground mb-2">
                    Register a Lab
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Add your blood bank or diagnostic lab to help connect
                    patients with the blood they need quickly.
                  </p>
                </div>
                <Button
                  onClick={() => navigate({ to: "/register/lab" })}
                  variant="outline"
                  className="border-indigo-200 text-indigo-700 hover:bg-indigo-50 font-semibold mt-auto"
                  data-ocid="home.register_lab_button"
                >
                  Register Your Lab
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </motion.div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
