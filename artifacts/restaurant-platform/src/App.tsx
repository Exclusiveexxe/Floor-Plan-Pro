import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { Home } from "./pages/Home";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { AdminDashboard } from "./pages/AdminDashboard";
import { StaffDashboard } from "./pages/StaffDashboard";
import { CustomerBooking } from "./pages/CustomerBooking";
import { Menu } from "./pages/Menu";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/menu" component={Menu} />
      <Route path="/booking" component={CustomerBooking} />

      {/* Admin Routes */}
      <Route path="/admin"              component={() => <AdminDashboard tab="map" />} />
      <Route path="/admin/map"          component={() => <AdminDashboard tab="map" />} />
      <Route path="/admin/3d"           component={() => <AdminDashboard tab="3d" />} />
      <Route path="/admin/reservations" component={() => <AdminDashboard tab="reservations" />} />
      <Route path="/admin/analytics"    component={() => <AdminDashboard tab="analytics" />} />
      <Route path="/admin/staff"        component={() => <AdminDashboard tab="staff" />} />
      <Route path="/admin/menu"         component={() => <AdminDashboard tab="menu" />} />

      {/* Staff Routes */}
      <Route path="/staff" component={StaffDashboard} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
