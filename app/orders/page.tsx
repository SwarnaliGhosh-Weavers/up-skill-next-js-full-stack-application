"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import { getUserOrdersAction } from "@/actions/order";
import { useAuth } from "@/context/AuthContext";
import type { SerializableOrder, OrderStatus } from "@/models/Order";

const statusStyles: Record<OrderStatus, string> = {
  pending:   "bg-yellow-100 text-yellow-700",
  paid:      "bg-green-100 text-green-700",
  failed:    "bg-red-100 text-red-600",
  cancelled: "bg-gray-100 text-gray-500",
};

export default function OrdersPage() {
  const { user, hydrated } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<SerializableOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!hydrated) return;
    if (!user) { router.replace("/login"); return; }

    getUserOrdersAction()
      .then(setOrders)
      .finally(() => setLoading(false));
  }, [hydrated, user]);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-10">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">My Orders</h1>
        <p className="text-sm text-gray-400 mb-8">Your order history</p>

        {/* Skeleton */}
        {loading && (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 p-5 animate-pulse space-y-3">
                <div className="h-4 bg-gray-200 rounded w-1/4" />
                <div className="h-3 bg-gray-100 rounded w-1/3" />
              </div>
            ))}
          </div>
        )}

        {/* Empty */}
        {!loading && orders.length === 0 && (
          <div className="text-center py-24 text-gray-400">
            <p className="text-5xl mb-4">📦</p>
            <p className="text-lg mb-2">No orders yet.</p>
            <Link href="/" className="text-indigo-600 hover:underline text-sm">
              Start shopping →
            </Link>
          </div>
        )}

        {/* Order list */}
        {!loading && orders.length > 0 && (
          <div className="space-y-4">
            {orders.map((order) => (
              <Link
                key={order._id}
                href={`/orders/${order._id}`}
                className="block bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition p-5"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-xs text-gray-400">
                    #{order._id.slice(-8).toUpperCase()}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${statusStyles[order.status]}`}>
                    {order.status}
                  </span>
                </div>

                {/* Item thumbnails */}
                <div className="flex items-center gap-2 mb-3">
                  {order.items.slice(0, 4).map((item, i) => (
                    <div key={i} className="w-10 h-10 rounded-lg bg-gray-100 shrink-0 overflow-hidden">
                      {item.image
                        ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        : <span className="flex items-center justify-center h-full text-lg">👕</span>}
                    </div>
                  ))}
                  {order.items.length > 4 && (
                    <span className="text-xs text-gray-400">+{order.items.length - 4} more</span>
                  )}
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">
                    {order.items.length} item{order.items.length !== 1 ? "s" : ""}
                  </span>
                  <div className="flex items-center gap-4">
                    <span className="text-gray-400 text-xs">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </span>
                    <span className="font-bold text-indigo-600">${order.total.toFixed(2)}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
