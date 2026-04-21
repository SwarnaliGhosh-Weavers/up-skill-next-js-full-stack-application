"use server";

import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";

export interface DashboardStats {
  totalProducts: number;
  totalStock: number;
  categories: number;
}

/**
 * getDashboardStats
 *
 * Fetches aggregated statistics for the admin dashboard in a single DB query.
 * Uses MongoDB aggregation pipeline to calculate:
 *  - totalProducts : total number of products in the store
 *  - totalStock    : sum of stock across all products
 *  - categories    : number of unique product categories
 *
 * Used by: app/admin/page.tsx
 */
export async function getDashboardStats(): Promise<DashboardStats> {
  await connectDB();

  const stats = await Product.aggregate([
    {
      $group: {
        _id: null,
        totalProducts: { $sum: 1 },
        totalStock: { $sum: "$stock" },
        categories: { $addToSet: "$category" },
      },
    },
    {
      $project: {
        _id: 0,
        totalProducts: 1,
        totalStock: 1,
        categories: { $size: "$categories" },
      },
    },
  ]);

  return stats[0] ?? { totalProducts: 0, totalStock: 0, categories: 0 };
}

/**
 * getCategoriesAction
 *
 * Returns a sorted list of all unique product categories directly from the DB.
 * Uses MongoDB's `distinct` — no static list, no separate API call needed.
 * Empty/null categories are filtered out automatically.
 *
 * Used by: app/admin/products/page.tsx (category filter dropdown)
 */
export async function getCategoriesAction(): Promise<string[]> {
  await connectDB();
  const categories = await Product.distinct("category");
  return categories.filter(Boolean).sort() as string[];
}
