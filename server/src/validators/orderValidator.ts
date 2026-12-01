import { z } from "zod";

export const getOrdersQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(10),
  status: z.enum(["pending", "processing", "shipped", "delivered", "cancelled"]).optional(),
});

export const orderLookupParamSchema = z.object({
  id: z.string().trim().min(1, "Order identifier is required"),
});

export const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().optional(),
        name: z.string().min(1, "Item name is required"),
        price: z.number().nonnegative("Price cannot be negative"),
        quantity: z.number().int().positive("Quantity must be at least 1").default(1),
      })
    )
    .min(1, "Order must contain at least one item"),
  shippingAddress: z
    .object({
      fullName: z.string().optional(),
      street: z.string().optional(),
      city: z.string().optional(),
      state: z.string().optional(),
      postalCode: z.string().optional(),
      country: z.string().optional(),
      phone: z.string().optional(),
    })
    .optional(),
});
