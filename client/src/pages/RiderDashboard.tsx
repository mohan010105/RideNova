import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useActiveRide, useRequestRide, useUpdateRideStatus } from "@/hooks/use-rides";
import { useCreateReview } from "@/hooks/use-reviews";
import MapUI from "@/components/MapUI";
import { Button } from "@/components/ui/Button";
import { calculateDistance, calculateEstimatedFare } from "@/lib/utils";
import { MapPin, Navigation, Search, CheckCircle2, Star, Menu, LogOut, History } from "lucide-react";
import { Link } from "wouter";

type Location = { lat: number; lng: number; address?: string };

export default function RiderDashboard() {
  const { user, logout } = useAuth();
  const { activeRide } = useActiveRide();
  const requestRide = useRequestRide();
  const updateRide = useUpdateRideStatus();
  const createReview = useCreateReview();

  const [pickup, setPickup] = useState<Location | null>(null);
  const [dropoff, setDropoff] = useState<Location | null>(null);
  const [selectionMode, setSelectionMode] = useState<'pickup' | 'dropoff' | 'none'>('pickup');
  const [menuOpen, setMenuOpen] = useState(false);
  
  // Review state
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [showReview, setShowReview] = useState(false);

  // Handle active ride changes
  useEffect(() => {
    if (activeRide) {
      setPickup(activeRide.pickupLocation as Location);
      setDropoff(activeRide.dropoffLocation as Location);
      setSelectionMode('none');
      
      if (activeRide.status === 'completed' && !showReview) {
        setShowReview(true);
      }
    } else if (!activeRide && !showReview) {
      if (pickup && dropoff) setSelectionMode('none');
      else if (!pickup) setSelectionMode('pickup');
      else setSelectionMode('dropoff');
    }
  }, [activeRide, showReview]);

  const handleMapClick = (loc: Location) => {
    if (selectionMode === 'pickup') {
      setPickup(loc);
      setSelectionMode('dropoff');
    } else if (selectionMode === 'dropoff') {
      setDropoff(loc);
      setSelectionMode('none');
    }
  };

  const handleRequestRide = async () => {
    if (!pickup || !dropoff) return;
    const distance = calculateDistance(pickup.lat, pickup.lng, dropoff.lat, dropoff.lng);
    const fare = calculateEstimatedFare(distance);
    
    await requestRide.mutateAsync({
      pickupLocation: pickup,
      dropoffLocation: dropoff,
      estimatedFare: fare,
    });
  };

  const handleCancelRide = async () => {
    if (activeRide) {
      await updateRide.mutateAsync({ id: activeRide.id, status: 'cancelled' });
      setPickup(null);
      setDropoff(null);
      setSelectionMode('pickup');
    }
  };

  const submitReview = async () => {
    if (activeRide) {
      await createReview.mutateAsync({
        rideId: activeRide.id,
        rating,
        comment: reviewComment,
      });
      setShowReview(false);
      setPickup(null);
      setDropoff(null);
      setSelectionMode('pickup');
    }
  };

  // Render different bottom sheets based on state
  const renderBottomSheet = () => {
    if (showReview) {
      return (
        <div className="glass-panel rounded-t-3xl p-6 md:p-8 slide-up-enter w-full max-w-md mx-auto">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={32} />
            </div>
            <h2 className="text-2xl font-bold font-display">You've arrived!</h2>
            <p className="text-muted-foreground mt-1">Payment of ${activeRide?.finalFare || activeRide?.estimatedFare} was successful.</p>
          </div>
          
          <div className="space-y-4">
            <p className="font-semibold text-center">How was your driver?</p>
            <div className="flex justify-center gap-2">
              {[1,2,3,4,5].map(star => (
                <button 
                  key={star} 
                  onClick={() => setRating(star)}
                  className="transition-transform hover:scale-110 active:scale-95"
                >
                  <Star 
                    size={36} 
                    className={star <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"} 
                  />
                </button>
              ))}
            </div>
            <textarea 
              className="w-full border-2 border-border rounded-xl p-3 text-sm focus:outline-none focus:border-primary mt-4"
              placeholder="Leave a compliment (optional)"
              rows={3}
              value={reviewComment}
              onChange={e => setReviewComment(e.target.value)}
            />
            <Button className="w-full mt-4" size="lg" onClick={submitReview}>
              Submit & Continue
            </Button>
          </div>
        </div>
      );
    }

    if (activeRide) {
      const statusMap: Record<string, string> = {
        'requested': 'Looking for a driver...',
        'accepted': 'Driver is on the way!',
        'in_progress': 'Heading to destination...',
      };

      return (
        <div className="glass-panel rounded-t-3xl p-6 md:p-8 slide-up-enter w-full max-w-md mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold font-display">{statusMap[activeRide.status] || activeRide.status}</h2>
              <p className="text-muted-foreground font-medium mt-1">Estimated Fare: ${activeRide.estimatedFare}</p>
            </div>
            <div className="w-12 h-12 rounded-full bg-primary/5 flex items-center justify-center">
              <Car className="text-primary" />
            </div>
          </div>
          
          <div className="space-y-4 relative before:absolute before:inset-0 before:ml-[11px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
            <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
              <div className="flex items-center justify-center w-6 h-6 rounded-full border-2 border-primary bg-background shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow"></div>
              <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-border bg-background shadow-sm">
                 <p className="text-sm font-medium">Pickup Location</p>
              </div>
            </div>
            <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
              <div className="flex items-center justify-center w-6 h-6 rounded-full border-2 border-blue-600 bg-background shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow"></div>
              <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-border bg-background shadow-sm">
                 <p className="text-sm font-medium">Dropoff Location</p>
              </div>
            </div>
          </div>

          {activeRide.status === 'requested' && (
            <Button variant="outline" className="w-full mt-6 text-destructive border-destructive/20 hover:bg-destructive/10" onClick={handleCancelRide}>
              Cancel Ride
            </Button>
          )}
        </div>
      );
    }

    if (pickup && dropoff) {
      const distance = calculateDistance(pickup.lat, pickup.lng, dropoff.lat, dropoff.lng);
      const fare = calculateEstimatedFare(distance);
      
      return (
        <div className="glass-panel rounded-t-3xl p-6 md:p-8 slide-up-enter w-full max-w-md mx-auto">
          <h2 className="text-2xl font-bold font-display mb-6">Confirm Ride</h2>
          
          <div className="bg-secondary/50 rounded-2xl p-4 mb-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-10 h-10 rounded-full bg-background flex items-center justify-center shadow-sm shrink-0">
                <Car className="text-primary" size={20} />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-lg">LiteX</h4>
                <p className="text-xs text-muted-foreground">{distance.toFixed(1)} km away</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-xl">${fare}</p>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
             <Button variant="outline" className="flex-1" onClick={() => { setDropoff(null); setSelectionMode('dropoff'); }}>
                Edit Route
             </Button>
             <Button 
                className="flex-[2]" 
                onClick={handleRequestRide}
                disabled={requestRide.isPending}
             >
                {requestRide.isPending ? "Requesting..." : "Confirm Ride"}
             </Button>
          </div>
        </div>
      );
    }

    return (
      <div className="glass-panel rounded-t-3xl p-6 md:p-8 slide-up-enter w-full max-w-md mx-auto">
        <h2 className="text-3xl font-bold font-display mb-6">Where to?</h2>
        <div className="space-y-3">
          <button 
            onClick={() => setSelectionMode('pickup')}
            className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all ${
              selectionMode === 'pickup' ? 'border-primary bg-primary/5' : 'border-transparent bg-secondary hover:bg-secondary/80'
            }`}
          >
            <MapPin className={selectionMode === 'pickup' ? 'text-primary' : 'text-muted-foreground'} />
            <div>
              <p className="font-semibold text-sm">Pickup</p>
              <p className="text-xs text-muted-foreground">{pickup ? "Location selected" : "Tap map to set"}</p>
            </div>
          </button>
          
          <button 
            onClick={() => { if(pickup) setSelectionMode('dropoff'); }}
            disabled={!pickup}
            className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all ${
              selectionMode === 'dropoff' ? 'border-blue-600 bg-blue-50' : 'border-transparent bg-secondary hover:bg-secondary/80 disabled:opacity-50'
            }`}
          >
            <Navigation className={selectionMode === 'dropoff' ? 'text-blue-600' : 'text-muted-foreground'} />
            <div>
              <p className="font-semibold text-sm">Dropoff</p>
              <p className="text-xs text-muted-foreground">{dropoff ? "Location selected" : (pickup ? "Tap map to set" : "Set pickup first")}</p>
            </div>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="h-screen w-full relative overflow-hidden flex flex-col">
      {/* Top Navigation */}
      <div className="absolute top-0 w-full z-50 p-4 flex justify-between items-start pointer-events-none">
        <button 
          onClick={() => setMenuOpen(!menuOpen)}
          className="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center pointer-events-auto hover:bg-gray-50 transition-colors"
        >
          <Menu />
        </button>
        
        {menuOpen && (
          <div className="absolute top-20 left-4 w-64 bg-white rounded-2xl shadow-2xl overflow-hidden pointer-events-auto slide-up-enter border border-border">
            <div className="p-6 bg-primary text-primary-foreground">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mb-3">
                <UserIcon className="text-white" />
              </div>
              <h3 className="font-bold text-lg">{user?.name}</h3>
              <p className="text-primary-foreground/70 text-sm">⭐ {user?.rating}</p>
            </div>
            <div className="p-2">
              <Link href="/history" className="flex items-center gap-3 p-3 rounded-xl hover:bg-secondary transition-colors font-medium">
                <History size={18} /> Ride History
              </Link>
              <button onClick={() => logout()} className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-destructive/10 text-destructive transition-colors font-medium text-left">
                <LogOut size={18} /> Log Out
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Map Layer */}
      <div className="flex-1 relative">
        <MapUI 
          pickup={pickup} 
          dropoff={dropoff} 
          onLocationSelect={handleMapClick}
          selectionMode={selectionMode}
          interactive={!activeRide && !showReview} // Disable map interaction during active ride
        />
      </div>

      {/* Bottom Sheet */}
      <div className="absolute bottom-0 w-full z-10 px-4 pb-4 md:pb-8">
         {renderBottomSheet()}
      </div>
    </div>
  );
}
