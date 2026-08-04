import { z } from 'zod';

export const createBookingSchema = z.object({
  branchId: z.number().int().positive(),
  stylistId: z.number().int().positive(),
  customerId: z.number().int().positive(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), // "YYYY-MM-DD"
  startTime: z.string().datetime(), // ISO 8601
  serviceIds: z.array(z.number().int().positive()).min(1),
  isRequested: z.boolean().default(false),
  isWalkIn: z.boolean().default(false),
  notes: z.string().max(500).optional(),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;

export const updateBookingStatusSchema = z.object({
  status: z.enum(['CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW']),
  cancelReason: z.string().max(255).optional().nullable(),
});

export type UpdateBookingStatusInput = z.infer<typeof updateBookingStatusSchema>;

export const availabilityQuerySchema = z.object({
  branchId: z.coerce.number().int().positive(),
  serviceId: z.coerce.number().int().positive(),
  stylistId: z.coerce.number().int().positive().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export type AvailabilityQuery = z.infer<typeof availabilityQuerySchema>;

export const holdSlotSchema = z.object({
  branchId: z.number().int().positive(),
  stylistId: z.number().int().positive(),
  startTime: z.string().datetime(),
  duration: z.number().int().positive(),
});

export type HoldSlotInput = z.infer<typeof holdSlotSchema>;
