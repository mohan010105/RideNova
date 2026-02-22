import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

type Ride = z.infer<typeof api.rides.history.responses[200]>[0];
type RequestRideInput = z.infer<typeof api.rides.request.input>;

export function useRideHistory() {
  return useQuery({
    queryKey: [api.rides.history.path],
    queryFn: async () => {
      const res = await fetch(api.rides.history.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch ride history");
      return res.json() as Promise<Ride[]>;
    },
    // Poll frequently to keep active rides updated
    refetchInterval: 3000, 
  });
}

// Helper to get the current active ride (requested, accepted, in_progress)
export function useActiveRide() {
  const { data: rides, isLoading } = useRideHistory();
  
  const activeRide = rides?.find(r => 
    r.status === 'requested' || 
    r.status === 'accepted' || 
    r.status === 'in_progress'
  );

  return { activeRide, isLoading };
}

export function useRequestRide() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: RequestRideInput) => {
      const res = await fetch(api.rides.request.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to request ride");
      return res.json() as Promise<Ride>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.rides.history.path] });
    }
  });
}

export function useUpdateRideStatus() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, status }: { id: number, status: string }) => {
      const url = buildUrl(api.rides.updateStatus.path, { id });
      const res = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update ride status");
      return res.json() as Promise<Ride>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.rides.history.path] });
    }
  });
}

export function useAcceptRide() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (rideId: number) => {
      const url = buildUrl(api.drivers.accept.path, { rideId });
      const res = await fetch(url, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to accept ride");
      return res.json() as Promise<Ride>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.rides.history.path] });
    }
  });
}
