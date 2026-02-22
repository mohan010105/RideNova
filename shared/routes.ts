import { z } from "zod";
import { insertUserSchema, insertRideSchema, insertPaymentSchema, insertReviewSchema, users, rides, payments, reviews } from "./schema";

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  unauthorized: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

export const api = {
  auth: {
    register: {
      method: "POST" as const,
      path: "/api/auth/register" as const,
      input: insertUserSchema,
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
      }
    },
    login: {
      method: "POST" as const,
      path: "/api/auth/login" as const,
      input: z.object({ email: z.string(), role: z.enum(["rider", "driver"]) }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      }
    },
    me: {
      method: "GET" as const,
      path: "/api/auth/me" as const,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      }
    }
  },
  rides: {
    request: {
      method: "POST" as const,
      path: "/api/rides/request" as const,
      input: z.object({
        pickupLocation: z.any(),
        dropoffLocation: z.any(),
        estimatedFare: z.string().or(z.number()),
      }),
      responses: {
        201: z.custom<typeof rides.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      }
    },
    updateStatus: {
      method: "PATCH" as const,
      path: "/api/rides/:id/status" as const,
      input: z.object({ status: z.string() }),
      responses: {
        200: z.custom<typeof rides.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    },
    history: {
      method: "GET" as const,
      path: "/api/rides/history" as const,
      responses: {
        200: z.array(z.custom<typeof rides.$inferSelect>()),
      }
    },
    get: {
      method: "GET" as const,
      path: "/api/rides/:id" as const,
      responses: {
        200: z.custom<typeof rides.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    }
  },
  drivers: {
    available: {
      method: "GET" as const,
      path: "/api/drivers/available" as const,
      responses: {
        200: z.array(z.custom<typeof users.$inferSelect>()),
      }
    },
    accept: {
      method: "POST" as const,
      path: "/api/drivers/accept/:rideId" as const,
      responses: {
        200: z.custom<typeof rides.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    }
  },
  payments: {
    createIntent: {
      method: "POST" as const,
      path: "/api/payments/create-intent" as const,
      input: z.object({ rideId: z.number() }),
      responses: {
        200: z.object({ clientSecret: z.string() }),
        404: errorSchemas.notFound,
      }
    },
  },
  reviews: {
    create: {
      method: "POST" as const,
      path: "/api/reviews" as const,
      input: insertReviewSchema.omit({ reviewerId: true }),
      responses: {
        201: z.custom<typeof reviews.$inferSelect>(),
      }
    },
    getByDriver: {
      method: "GET" as const,
      path: "/api/drivers/:id/reviews" as const,
      responses: {
        200: z.array(z.custom<typeof reviews.$inferSelect>()),
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
