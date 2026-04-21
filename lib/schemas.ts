import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["customer", "admin"]).optional().default("customer"),
});

export const productSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional().default(""),
  price: z.number().positive(),
  category: z.string().optional().default("Uncategorized"),
  image: z.string().optional().default(""),
  stock: z.number().int().min(0).optional().default(0),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ProductInput = z.infer<typeof productSchema>;
