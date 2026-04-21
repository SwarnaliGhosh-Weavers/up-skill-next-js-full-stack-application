"use server";

import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";
import type { SerializableOrder } from "@/models/Order";
import { getSessionUser } from "@/lib/session";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toSerializable(doc: any): SerializableOrder {
  return {
    _id: doc._id.toString(),
    userId: doc.userId.toString(),
    items: doc.items.map((item: any) => ({
      productId: item.productId.toString(),
      name: item.name,
      price: item.price,
      image: item.image,
      quantity: item.quantity,
    })),
    total: doc.total,
    status: doc.status,
    stripeSessionId: doc.stripeSessionId,
    stripePaymentIntentId: doc.stripePaymentIntentId ?? undefined,
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : String(doc.createdAt),
    updatedAt: doc.updatedAt instanceof Date ? doc.updatedAt.toISOString() : String(doc.updatedAt),
  };
}

export async function getOrderAction(orderId: string): Promise<SerializableOrder | null> {
  const user = await getSessionUser();
  if (!user) return null;

  await connectDB();
  const order = await Order.findOne({ _id: orderId, userId: user.id }).lean();
  if (!order) return null;

  return toSerializable(order);
}

export async function getUserOrdersAction(): Promise<SerializableOrder[]> {
  const user = await getSessionUser();
  if (!user) return [];

  await connectDB();
  const orders = await Order.find({ userId: user.id }).sort({ createdAt: -1 }).lean();
  return orders.map(toSerializable);
}

export async function getAdminOrdersAction(
  page = 1,
  limit = 10
): Promise<{ orders: SerializableOrder[]; total: number }> {
  const user = await getSessionUser();

  console.log("[admin orders] user from session:", user);

  if (!user || user.role !== "admin") {
    console.log("[admin orders] blocked — user null or not admin");
    return { orders: [], total: 0 };
  }

  await connectDB();
  const skip = (page - 1) * limit;

  const [orders, total] = await Promise.all([
    Order.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Order.countDocuments(),
  ]);

  console.log("[admin orders] found:", total, "orders");

  return { orders: orders.map(toSerializable), total };
}
