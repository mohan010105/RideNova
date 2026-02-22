import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useRideHistory, useActiveRide, useAcceptRide, useUpdateRideStatus } from "@/hooks/use-rides";
import MapUI from "@/components/MapUI";
import { Button } from "@/components/ui/Button";
import { LogOut, Navigation, User, MapPin, CheckCircle } from "lucide-react";
import { Link } from "wouter";

type Location = { lat: number; lng: number; address?: string };

export default function DriverDashboard() {
  const { user, logout } = useAuth();
  const { data: rides, isLoading } = useRideHistory();
  const { activeRide } = useActiveRide();
  const acceptRide = useAcceptRide();
  const updateRide = useUpdateRideStatus();

  // Mock driver location
  const driverLocation: Location = { lat: 37.7749, lng: -122.4194 };

  const handleAccept = async (id: number) => {
    await acceptRide.mutateAsync(id);
  };

  const handleUpdateStatus = async (status: string) => {
    if (activeRide) {
      // If completing, we might calculate final fare here, but we'll use estimated for mock
      await updateRide.mutateAsync({ id: activeRide.id, status });
    }
  };

  // Filter available requests (mocking by taking 'requested' rides)
  const availableRequests = rides?.filter(r => r.status === 'requested') || [];

  if (activeRide) {
    return (
      <div className="h-screen w-full relative flex flex-col">
        <div className="absolute top-4 left-4 z-50">
          <div className="bg-primary text-primary-foreground px-4 py-2 rounded-full font-bold shadow-lg flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
            ACTIVE RIDE
          </div>
        </div>

        <div className="flex-1 relative">
          <MapUI 
            pickup={activeRide.pickupLocation as Location} 
            dropoff={activeRide.dropoffLocation as Location} 
            driverLocation={activeRide.status === 'accepted' ? driverLocation : undefined}
            selectionMode="none"
            interactive={true}
          />
        </div>

        <div className="absolute bottom-0 w-full z-10 px-4 pb-4 md:pb-8">
          <div className="glass-panel rounded-3xl p-6 md:p-8 slide-up-enter w-full max-w-md mx-auto shadow-2xl border-t-4 border-t-primary">
             <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-sm font-bold text-primary tracking-wider uppercase mb-1">CURRENT STATUS</p>
                  <h2 className="text-2xl font-bold font-display capitalize">{activeRide.status.replace('_', ' ')}</h2>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground font-medium">Estimated Fare</p>
                  <p className="text-2xl font-bold text-green-600">${activeRide.estimatedFare}</p>
                </div>
             </div>

             <div className="bg-secondary/50 rounded-xl p-4 mb-6 space-y-4">
                <div className="flex items-start gap-3">
                   <MapPin className="text-primary mt-1 shrink-0" size={18} />
                   <p className="text-sm font-medium">Pickup Location<br/><span className="text-xs text-muted-foreground font-normal">Client is waiting</span></p>
                </div>
                <div className="w-full h-px bg-border"></div>
                <div className="flex items-start gap-3">
                   <Navigation className="text-blue-600 mt-1 shrink-0" size={18} />
                   <p className="text-sm font-medium">Dropoff Location<br/><span className="text-xs text-muted-foreground font-normal">Destination</span></p>
                </div>
             </div>

             {activeRide.status === 'accepted' && (
                <Button size="lg" className="w-full" onClick={() => handleUpdateStatus('in_progress')}>
                  Pick Up Rider
                </Button>
             )}
             {activeRide.status === 'in_progress' && (
                <Button size="lg" className="w-full bg-green-600 hover:bg-green-700" onClick={() => handleUpdateStatus('completed')}>
                  Complete Ride
                </Button>
             )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="bg-primary text-primary-foreground p-6 sticky top-0 z-20 shadow-md">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold font-display">Driver Portal</h1>
            <p className="text-primary-foreground/70 text-sm flex items-center gap-2 mt-1">
              <span className="w-2 h-2 rounded-full bg-green-400"></span> Online and looking
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="font-bold">{user?.name}</p>
              <p className="text-xs text-primary-foreground/70">⭐ {user?.rating}</p>
            </div>
            <button onClick={() => logout()} className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto p-4 md:p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">Nearby Requests</h2>
          <span className="bg-secondary text-secondary-foreground px-3 py-1 rounded-full text-sm font-bold">
            {availableRequests.length}
          </span>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1,2,3].map(i => (
              <div key={i} className="h-32 bg-secondary/50 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : availableRequests.length === 0 ? (
          <div className="text-center py-20 bg-secondary/30 rounded-3xl border border-dashed border-border">
            <div className="w-20 h-20 bg-background rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
              <CheckCircle className="text-muted-foreground w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">No requests right now</h3>
            <p className="text-muted-foreground">Stay online. We'll ping you when a ride is requested.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {availableRequests.map(ride => (
              <div key={ride.id} className="bg-card border border-border rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="bg-primary/10 text-primary text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wider">New Request</span>
                    <p className="text-sm text-muted-foreground mt-2">Just now</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-green-600">${ride.estimatedFare}</p>
                    <p className="text-xs font-semibold text-muted-foreground uppercase">Estimated</p>
                  </div>
                </div>
                
                <div className="flex gap-4">
                  <Button className="flex-1" onClick={() => handleAccept(ride.id)} disabled={acceptRide.isPending}>
                    Accept Ride
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
