import { Toaster } from "@/components/ui/sonner";
import {
  Outlet,
  RootRoute,
  Route,
  Router,
  RouterProvider,
  redirect,
} from "@tanstack/react-router";
import { DonorDashboardPage } from "./pages/DonorDashboardPage";
import { HomePage } from "./pages/HomePage";
import { RegisterDonorPage } from "./pages/RegisterDonorPage";
import { RegisterLabPage } from "./pages/RegisterLabPage";
import { SearchPage } from "./pages/SearchPage";

// ── Root layout ─────────────────────────────────────────────
const rootRoute = new RootRoute({
  component: () => (
    <>
      <Outlet />
      <Toaster position="top-right" richColors />
    </>
  ),
});

// ── Home ────────────────────────────────────────────────────
const homeRoute = new Route({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});

// ── Search ──────────────────────────────────────────────────
const searchRoute = new Route({
  getParentRoute: () => rootRoute,
  path: "/search",
  component: SearchPage,
  validateSearch: (search: Record<string, unknown>) => ({
    type: (search.type as string) || "donor",
    bloodGroup: (search.bloodGroup as string) || undefined,
    city: (search.city as string) || undefined,
  }),
});

// ── Register Donor ──────────────────────────────────────────
const registerDonorRoute = new Route({
  getParentRoute: () => rootRoute,
  path: "/register/donor",
  component: RegisterDonorPage,
});

// ── Register Lab ────────────────────────────────────────────
const registerLabRoute = new Route({
  getParentRoute: () => rootRoute,
  path: "/register/lab",
  component: RegisterLabPage,
});

// ── Donor Dashboard ─────────────────────────────────────────
const donorDashboardRoute = new Route({
  getParentRoute: () => rootRoute,
  path: "/dashboard",
  component: DonorDashboardPage,
});

// ── Catch-all redirect ───────────────────────────────────────
const notFoundRoute = new Route({
  getParentRoute: () => rootRoute,
  path: "*",
  beforeLoad: () => {
    throw redirect({ to: "/" });
  },
  component: () => null,
});

// ── Router ──────────────────────────────────────────────────
const routeTree = rootRoute.addChildren([
  homeRoute,
  searchRoute,
  registerDonorRoute,
  registerLabRoute,
  donorDashboardRoute,
  notFoundRoute,
]);

const router = new Router({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
