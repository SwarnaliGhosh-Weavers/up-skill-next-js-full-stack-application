import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Cart from "@/models/Cart";
import Product from "@/models/Product";
import { withAuth } from "@/lib/withAuth";
import { z } from "zod";

const addItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().positive().default(1),
});

const updateItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(0), // 0 = remove
});

// GET /api/cart — get current user's cart
export const GET = withAuth(async (_req, { user }) => {
  await connectDB();
  const cart = await Cart.findOne({ userId: user.id }).lean();
  return NextResponse.json(cart?.items ?? []);
});

// POST /api/cart — add item to cart
export const POST = withAuth(async (req: NextRequest, { user }) => {
  const body = await req.json();
  const parsed = addItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid input", errors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }
  const { productId, quantity } = parsed.data;

  await connectDB();
  const product = await Product.findById(productId);
  if (!product) return NextResponse.json({ message: "Product not found" }, { status: 404 });
  if (product.stock < quantity) return NextResponse.json({ message: "Not enough stock" }, { status: 400 });

  let cart = await Cart.findOne({ userId: user.id });
  if (!cart) {
    cart = await Cart.create({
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

  return NextResponse.json(cart.items, { status: 200 });
});

// PATCH /api/cart — update item quantity (0 = remove)
export const PATCH = withAuth(async (req: NextRequest, { user }) => {
  const body = await req.json();
  const parsed = updateItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid input" }, { status: 400 });
  }
  const { productId, quantity } = parsed.data;

  await connectDB();
  const cart = await Cart.findOne({ userId: user.id });
  if (!cart) return NextResponse.json({ message: "Cart not found" }, { status: 404 });

  if (quantity === 0) {
    cart.items = cart.items.filter((i) => i.productId.toString() !== productId);
  } else {
    const item = cart.items.find((i) => i.productId.toString() === productId);
    if (!item) return NextResponse.json({ message: "Item not in cart" }, { status: 404 });
    item.quantity = quantity;
  }

  await cart.save();
  return NextResponse.json(cart.items);
});

// DELETE /api/cart — clear entire cart
export const DELETE = withAuth(async (_req, { user }) => {
  await connectDB();
  await Cart.findOneAndUpdate({ userId: user.id }, { items: [] });
  return NextResponse.json({ message: "Cart cleared" });
});
