"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import Cart from "@/models/Cart";
import Product from "@/models/Product";
import type { ICartItem } from "@/models/Cart";

export interface CartState {
  error?: string;
  success?: string;
}

export async function addToCartAction(
  _prev: CartState,
  formData: FormData
): Promise<CartState> {
  const user = await getSessionUser();
  if (!user) return { error: "Please login to add items to cart." };

  const productId = formData.get("productId")?.toString();
  const quantity = parseInt(formData.get("quantity")?.toString() || "1");
  if (!productId) return { error: "Invalid product." };

  await connectDB();
  const product = await Product.findById(productId);
  if (!product) return { error: "Product not found." };
  if (product.stock < quantity) return { error: "Not enough stock." };

  const cart = await Cart.findOne({ userId: user.id });
  if (!cart) {
    await Cart.create({
      userId: user.id,
      items: [{ productId, name: product.name, price: product.price, image: product.image, quantity }],
    });
  } else {
    const existing = cart.items.find((i) => i.productId.toString() === productId);
    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.items.push({ productId, name: product.name, price: product.price, image: product.image, quantity });
    }
    await cart.save();
  }

  revalidatePath("/");
  return { success: `"${product.name}" added to cart.` };
}

export async function getCartAction(): Promise<ICartItem[]> {
  const user = await getSessionUser();
  if (!user) return [];

  await connectDB();
  const cart = await Cart.findOne({ userId: user.id }).lean();
  return (cart?.items as ICartItem[]) ?? [];
}
