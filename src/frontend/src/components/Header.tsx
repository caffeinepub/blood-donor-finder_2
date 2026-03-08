import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import {
  Droplets,
  LayoutDashboard,
  Loader2,
  LogIn,
  LogOut,
} from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export function Header() {
  const { identity, login, clear, isInitializing, isLoggingIn } =
    useInternetIdentity();

  const isLoggedIn =
    identity !== undefined && !identity.getPrincipal().isAnonymous();

  return (
    <header className="sticky top-0 z-40 bg-card/90 backdrop-blur-sm border-b border-border shadow-xs">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2.5 group"
          data-ocid="nav.link"
        >
          <div className="w-9 h-9 blood-gradient rounded-lg flex items-center justify-center shadow-crimson group-hover:shadow-lg transition-shadow">
            <Droplets className="w-5 h-5 text-white" />
          </div>
          <span className="font-display text-lg font-semibold text-foreground tracking-tight">
            Blood Donor Finder
          </span>
        </Link>

        <div className="flex items-center gap-1">
          <nav className="hidden sm:flex items-center gap-1">
            <Link
              to="/register/donor"
              className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary rounded-md transition-colors"
              data-ocid="nav.donor_link"
            >
              Register as Donor
            </Link>
            <Link
              to="/register/lab"
              className="px-4 py-2 text-sm font-medium text-primary hover:bg-accent rounded-md transition-colors"
              data-ocid="nav.lab_link"
            >
              Register a Lab
            </Link>
          </nav>

          {/* Auth section */}
          {isInitializing ? (
            <div className="w-8 h-8 flex items-center justify-center">
              <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
            </div>
          ) : isLoggedIn ? (
            <div className="flex items-center gap-1 ml-2">
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="gap-1.5 text-sm font-medium"
                data-ocid="header.dashboard_link"
              >
                <Link to="/dashboard">
                  <LayoutDashboard className="w-4 h-4" />
                  <span className="hidden sm:inline">My Dashboard</span>
                </Link>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => clear()}
                className="gap-1.5 text-sm"
                data-ocid="header.logout_button"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => login()}
              disabled={isLoggingIn}
              className="ml-2 gap-1.5 text-sm font-medium"
              data-ocid="header.login_button"
            >
              {isLoggingIn ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LogIn className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">
                {isLoggingIn ? "Signing in…" : "Login"}
              </span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
