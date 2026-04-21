"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";

export interface ProductState {
  error?: string;
}

export async function addProductAction(
  _prev: ProductState,
  formData: FormData
): Promise<ProductState> {
  const user = await getSessionUser();
  if (!user) return { error: "Unauthorized. Please login." };
  if (user.role !== "admin") return { error: "Forbidden: admins only." };

  const name = formData.get("name")?.toString().trim();
  const price = parseFloat(formData.get("price")?.toString() || "");
  const category = formData.get("category")?.toString().trim() || "";
  const description = formData.get("description")?.toString().trim() || "";
  const image = formData.get("image")?.toString().trim() || "";
  const stock = parseInt(formData.get("stock")?.toString() || "0");

  if (!name) return { error: "Product name is required." };
  if (isNaN(price) || price <= 0) return { error: "Enter a valid price." };

  await connectDB();
  await Product.create({ name, price, category, description, image, stock });

  revalidatePath("/admin/products");
  revalidatePath("/");
  redirect("/admin/products");
}
