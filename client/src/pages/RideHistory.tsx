import { useAuth } from "@/hooks/use-auth";
import { useRideHistory } from "@/hooks/use-rides";
import { format } from "date-fns";
import { ArrowLeft, MapPin, Navigation, Car, CalendarClock } from "lucide-react";
import { Link } from "wouter";

export default function RideHistory() {
  const { user } = useAuth();
  const { data: rides, isLoading } = useRideHistory();

  // Filter for completed or cancelled rides
  const pastRides = rides?.filter(r => r.status === 'completed' || r.status === 'cancelled').reverse() || [];

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b border-border sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center gap-4">
          <Link href="/" className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-secondary transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-xl font-bold font-display">Your Rides</h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto p-4 md:p-6">
        {isLoading ? (
          <div className="space-y-4">
            {[1,2,3].map(i => (
               <div key={i} className="h-40 bg-secondary/50 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : pastRides.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center mx-auto mb-6">
              <CalendarClock className="text-muted-foreground w-10 h-10" />
            </div>
            <h3 className="text-2xl font-bold mb-2">No past rides</h3>
            <p className="text-muted-foreground">When you complete a ride, it will appear here.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {pastRides.map(ride => (
              <div key={ride.id} className="bg-card border border-border rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4 border-b border-border pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center">
                      <Car size={18} className="text-primary" />
                    </div>
                    <div>
                      <p className="font-bold">LiteX</p>
                      <p className="text-xs text-muted-foreground">{format(new Date(ride.createdAt || new Date()), 'MMM d, yyyy • h:mm a')}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold">${ride.finalFare || ride.estimatedFare}</p>
                    <span className={`text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wider ${
                      ride.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {ride.status}
                    </span>
                  </div>
                </div>

                <div className="space-y-3 pl-2 relative before:absolute before:left-4 before:top-4 before:bottom-4 before:w-0.5 before:bg-border">
                  <div className="flex items-start gap-4 relative">
                    <div className="w-4 h-4 rounded-full border-2 border-primary bg-background mt-0.5 relative z-10 shrink-0"></div>
                    <p className="text-sm font-medium text-foreground">Pickup Location</p>
                  </div>
                  <div className="flex items-start gap-4 relative">
                    <div className="w-4 h-4 rounded-full border-2 border-blue-600 bg-background mt-0.5 relative z-10 shrink-0"></div>
                    <p className="text-sm font-medium text-foreground">Dropoff Location</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
