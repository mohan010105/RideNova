import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap, Polyline } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Navigation, Car } from 'lucide-react';
import { renderToString } from 'react-dom/server';

type Location = { lat: number; lng: number; address?: string };

interface MapUIProps {
  pickup: Location | null;
  dropoff: Location | null;
  driverLocation?: Location | null;
  onLocationSelect?: (loc: Location) => void;
  selectionMode?: 'pickup' | 'dropoff' | 'none';
  interactive?: boolean;
}

// Custom Leaflet Icons using Lucide React
const createCustomIcon = (iconElement: React.ReactElement, className: string) => {
  return L.divIcon({
    html: `<div class="marker-pin">${renderToString(iconElement)}</div>`,
    className: className,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
  });
};

const pickupIcon = createCustomIcon(<MapPin size={18} />, 'custom-marker-pickup');
const dropoffIcon = createCustomIcon(<Navigation size={18} />, 'custom-marker-dropoff');
const driverIcon = createCustomIcon(<Car size={20} />, 'custom-marker-driver');

// Component to handle map clicks
function MapClickHandler({ onLocationSelect, active }: { onLocationSelect?: (loc: Location) => void, active: boolean }) {
  useMapEvents({
    click(e) {
      if (active && onLocationSelect) {
        onLocationSelect({ lat: e.latlng.lat, lng: e.latlng.lng, address: "Selected Location" });
      }
    },
  });
  return null;
}

// Component to adjust bounds when markers change
function MapBounds({ pickup, dropoff, driverLocation }: { pickup: Location | null, dropoff: Location | null, driverLocation?: Location | null }) {
  const map = useMap();
  
  useEffect(() => {
    const points: L.LatLngTuple[] = [];
    if (pickup) points.push([pickup.lat, pickup.lng]);
    if (dropoff) points.push([dropoff.lat, dropoff.lng]);
    if (driverLocation) points.push([driverLocation.lat, driverLocation.lng]);
    
    if (points.length > 1) {
      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });
    } else if (points.length === 1) {
      map.setView(points[0], 15);
    }
  }, [map, pickup, dropoff, driverLocation]);

  return null;
}

export default function MapUI({ 
  pickup, 
  dropoff, 
  driverLocation,
  onLocationSelect, 
  selectionMode = 'none',
  interactive = true
}: MapUIProps) {
  // Default to a generic city center (e.g., New York or London, let's use SF)
  const defaultCenter: L.LatLngTuple = [37.7749, -122.4194]; 

  return (
    <div className="w-full h-full relative z-0">
      <MapContainer 
        center={defaultCenter} 
        zoom={13} 
        scrollWheelZoom={interactive}
        dragging={interactive}
        className="w-full h-full"
        zoomControl={interactive}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        
        <MapClickHandler 
          onLocationSelect={onLocationSelect} 
          active={selectionMode !== 'none'} 
        />
        
        <MapBounds pickup={pickup} dropoff={dropoff} driverLocation={driverLocation} />

        {pickup && (
          <Marker position={[pickup.lat, pickup.lng]} icon={pickupIcon} />
        )}
        
        {dropoff && (
          <Marker position={[dropoff.lat, dropoff.lng]} icon={dropoffIcon} />
        )}

        {driverLocation && (
          <Marker position={[driverLocation.lat, driverLocation.lng]} icon={driverIcon} />
        )}

        {pickup && dropoff && (
          <Polyline 
            positions={[
              [pickup.lat, pickup.lng],
              [dropoff.lat, dropoff.lng]
            ]}
            color="#000000"
            weight={4}
            opacity={0.8}
            dashArray="10, 10"
          />
        )}
      </MapContainer>
      
      {selectionMode !== 'none' && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none z-[400] opacity-50">
           {selectionMode === 'pickup' ? <MapPin size={40} className="text-black mb-10" /> : <Navigation size={40} className="text-blue-600 mb-10" />}
        </div>
      )}
    </div>
  );
}
