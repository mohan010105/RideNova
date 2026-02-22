import { pgTable, text, serial, integer, timestamp, json, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  role: text("role").notNull(), // 'rider' | 'driver'
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  rating: numeric("rating").default('5.0'),
  createdAt: timestamp("created_at").defaultNow(),
});

export const rides = pgTable("rides", {
  id: serial("id").primaryKey(),
  riderId: integer("rider_id").references(() => users.id).notNull(),
  driverId: integer("driver_id").references(() => users.id),
  pickupLocation: json("pickup_location").notNull(), // { lat, lng, address }
  dropoffLocation: json("dropoff_location").notNull(), // { lat, lng, address }
  estimatedFare: numeric("estimated_fare").notNull(),
  finalFare: numeric("final_fare"),
  status: text("status").notNull().default('requested'), // 'requested', 'accepted', 'in_progress', 'completed', 'cancelled'
  createdAt: timestamp("created_at").defaultNow(),
});

export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  rideId: integer("ride_id").references(() => rides.id).notNull(),
  stripePaymentId: text("stripe_payment_id"),
  amount: numeric("amount").notNull(),
  status: text("status").notNull().default('pending'), // 'pending', 'completed', 'failed'
  createdAt: timestamp("created_at").defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  rideId: integer("ride_id").references(() => rides.id).notNull(),
  reviewerId: integer("reviewer_id").references(() => users.id).notNull(),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true, rating: true, createdAt: true });
export const insertRideSchema = createInsertSchema(rides).omit({ id: true, createdAt: true });
export const insertPaymentSchema = createInsertSchema(payments).omit({ id: true, createdAt: true });
export const insertReviewSchema = createInsertSchema(reviews).omit({ id: true, createdAt: true });

export type User = typeof users.$inferSelect;
export type Ride = typeof rides.$inferSelect;
export type Payment = typeof payments.$inferSelect;
export type Review = typeof reviews.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertRide = z.infer<typeof insertRideSchema>;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type InsertReview = z.infer<typeof insertReviewSchema>;
