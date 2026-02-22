## Packages
leaflet | Maps rendering
react-leaflet | React bindings for Leaflet
@types/leaflet | TypeScript definitions for Leaflet
date-fns | Date formatting for ride history
clsx | Class name merging
tailwind-merge | Tailwind class merging utility

## Notes
- Map uses standard OpenStreetMap tiles to avoid API key requirements.
- Real-time ride updates use React Query polling (`refetchInterval: 3000`) as WebSockets aren't explicitly defined for ride tracking in the schema.
- Mock fare calculation uses a simple Haversine distance formula on the client before submission.
- Leaflet CSS is imported directly in index.css.
- Leaflet marker icons are custom HTML `divIcon` using Lucide icons for a premium look, avoiding standard Vite asset pipeline issues with default markers.
