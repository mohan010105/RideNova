import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";

// Pages
import AuthPage from "@/pages/AuthPage";
import RiderDashboard from "@/pages/RiderDashboard";
import DriverDashboard from "@/pages/DriverDashboard";
import RideHistory from "@/pages/RideHistory";
import NotFound from "@/pages/not-found";
import { Loader2 } from "lucide-react";

// Protection Wrapper
function ProtectedRoute({ component: Component, allowedRole }: { component: any, allowedRole?: 'rider' | 'driver' }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/auth" />;
  }

  if (allowedRole && user.role !== allowedRole) {
    // If wrong role, redirect to their actual dashboard
    return <Redirect to="/" />;
  }

  return <Component />;
}

// Home Router based on Role
function HomeRouter() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/auth" />;
  }

  if (user.role === 'driver') {
    return <DriverDashboard />;
  }

  return <RiderDashboard />;
}

function AuthRoute() {
  const { user, isLoading } = useAuth();
  if (isLoading) return null;
  if (user) return <Redirect to="/" />;
  return <AuthPage />;
}

function HistoryRoute() {
  return <ProtectedRoute component={RideHistory} />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomeRouter} />
      <Route path="/auth" component={AuthRoute} />
      <Route path="/history" component={HistoryRoute} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
