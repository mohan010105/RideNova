import { db } from "./db";
import { users, rides, payments, reviews, type InsertUser, type User, type InsertRide, type Ride, type Payment, type Review, type InsertReview } from "@shared/schema";
import { eq, or, and, ne } from "drizzle-orm";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createRide(ride: InsertRide): Promise<Ride>;
  updateRideStatus(id: number, status: string, finalFare?: string): Promise<Ride>;
  acceptRide(rideId: number, driverId: number): Promise<Ride>;
  getRide(id: number): Promise<Ride | undefined>;
  getRidesByUser(userId: number, role: string): Promise<Ride[]>;
  getAvailableRides(): Promise<Ride[]>;
  createReview(review: InsertReview): Promise<Review>;
  getReviewsByDriver(driverId: number): Promise<Review[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async createRide(ride: InsertRide): Promise<Ride> {
    const [newRide] = await db.insert(rides).values(ride).returning();
    return newRide;
  }

  async updateRideStatus(id: number, status: string, finalFare?: string): Promise<Ride> {
    const updates: Partial<InsertRide> = { status };
    if (finalFare) updates.finalFare = finalFare;
    const [updatedRide] = await db.update(rides).set(updates).where(eq(rides.id, id)).returning();
    return updatedRide;
  }

  async acceptRide(rideId: number, driverId: number): Promise<Ride> {
    const [updatedRide] = await db.update(rides).set({ driverId, status: "accepted" }).where(eq(rides.id, rideId)).returning();
    return updatedRide;
  }

  async getRide(id: number): Promise<Ride | undefined> {
    const [ride] = await db.select().from(rides).where(eq(rides.id, id));
    return ride;
  }

  async getRidesByUser(userId: number, role: string): Promise<Ride[]> {
    if (role === 'rider') {
      return await db.select().from(rides).where(eq(rides.riderId, userId));
    } else {
      return await db.select().from(rides).where(eq(rides.driverId, userId));
    }
  }

  async getAvailableRides(): Promise<Ride[]> {
    return await db.select().from(rides).where(eq(rides.status, "requested"));
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    return newReview;
  }

  async getReviewsByDriver(driverId: number): Promise<Review[]> {
    const driverRides = await this.getRidesByUser(driverId, 'driver');
    const rideIds = driverRides.map(r => r.id);
    if (rideIds.length === 0) return [];
    
    const allReviews = await db.select().from(reviews);
    return allReviews.filter(r => rideIds.includes(r.rideId));
  }
}

export const storage = new DatabaseStorage();