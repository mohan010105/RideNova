import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.post(api.auth.register.path, async (req, res) => {
    try {
      const input = api.auth.register.input.parse(req.body);
      let user = await storage.getUserByEmail(input.email);
      if (user) {
        return res.status(400).json({ message: "User already exists", field: "email" });
      }
      user = await storage.createUser(input);
      res.status(201).json(user);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      } else {
        res.status(500).json({ message: "Internal Error" });
      }
    }
  });

  app.post(api.auth.login.path, async (req, res) => {
    try {
      const input = api.auth.login.input.parse(req.body);
      const user = await storage.getUserByEmail(input.email);
      if (!user || user.role !== input.role) {
        return res.status(401).json({ message: "Invalid credentials or role" });
      }
      res.status(200).json(user);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
    }
  });

  app.get(api.auth.me.path, async (req, res) => {
    res.status(401).json({ message: "Not authenticated" });
  });

  app.post(api.rides.request.path, async (req, res) => {
    try {
      const bodySchema = api.rides.request.input.extend({
        riderId: z.coerce.number()
      });
      const input = bodySchema.parse(req.body);
      const ride = await storage.createRide({
        riderId: input.riderId,
        pickupLocation: input.pickupLocation,
        dropoffLocation: input.dropoffLocation,
        estimatedFare: String(input.estimatedFare)
      });
      res.status(201).json(ride);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
    }
  });

  app.patch(api.rides.updateStatus.path, async (req, res) => {
    try {
      const input = api.rides.updateStatus.input.parse(req.body);
      const ride = await storage.updateRideStatus(Number(req.params.id), input.status);
      res.status(200).json(ride);
    } catch (err) {
      res.status(404).json({ message: "Ride not found" });
    }
  });

  app.get(api.rides.history.path, async (req, res) => {
    const userId = Number(req.query.userId);
    const role = String(req.query.role);
    if (!userId || !role) return res.status(400).json({ message: "Missing params" });
    
    const rides = await storage.getRidesByUser(userId, role);
    res.status(200).json(rides);
  });

  app.get(api.rides.get.path, async (req, res) => {
    const ride = await storage.getRide(Number(req.params.id));
    if (!ride) return res.status(404).json({ message: "Not found" });
    res.status(200).json(ride);
  });

  app.get(api.drivers.available.path, async (req, res) => {
    const rides = await storage.getAvailableRides();
    res.status(200).json(rides);
  });

  app.post(api.drivers.accept.path, async (req, res) => {
    try {
      const driverId = Number(req.body.driverId);
      const rideId = Number(req.params.rideId);
      const ride = await storage.acceptRide(rideId, driverId);
      res.status(200).json(ride);
    } catch (err) {
      res.status(404).json({ message: "Ride not found" });
    }
  });

  app.post(api.payments.createIntent.path, async (req, res) => {
    res.status(200).json({ clientSecret: "mock_secret_123" });
  });

  app.post(api.reviews.create.path, async (req, res) => {
    try {
      const input = api.reviews.create.input.extend({ reviewerId: z.coerce.number() }).parse(req.body);
      const review = await storage.createReview(input);
      res.status(201).json(review);
    } catch (err) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.get(api.reviews.getByDriver.path, async (req, res) => {
    const reviews = await storage.getReviewsByDriver(Number(req.params.id));
    res.status(200).json(reviews);
  });

  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const rides = await storage.getAvailableRides(); // Check DB
  
  const existingRider = await storage.getUserByEmail('rider@example.com');
  if (!existingRider) {
    await storage.createUser({
      name: "Alice Rider",
      email: "rider@example.com",
      phone: "555-0101",
      role: "rider",
    });
  }
  
  const existingDriver = await storage.getUserByEmail('driver@example.com');
  if (!existingDriver) {
    await storage.createUser({
      name: "Bob Driver",
      email: "driver@example.com",
      phone: "555-0202",
      role: "driver",
    });
  }
}