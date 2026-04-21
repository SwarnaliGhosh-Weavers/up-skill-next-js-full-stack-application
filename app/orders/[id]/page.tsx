"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import { getOrderAction } from "@/actions/order";
import { useAppDispatch } from "@/store/hooks";
import { resetCart } from "@/store/cartSlice";
import type { SerializableOrder } from "@/models/Order";

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const [order, setOrder] = useState<SerializableOrder | null>(null);
  const [loading, setLoading] = useState(true);

  const isSuccess = !!searchParams.get("session_id");

  useEffect(() => {
    // Clear Redux cart on successful payment redirect
    if (isSuccess) dispatch(resetCart());

    getOrderAction(id)
      .then(setOrder)
      .finally(() => setLoading(false));
  }, [id]);

  const statusConfig: Record<string, { label: string; color: string; icon: string }> = {
    paid:      { label: "Payment Successful", color: "bg-green-50 border-green-200 text-green-700", icon: "✓" },
    pending:   { label: "Payment Pending",    color: "bg-yellow-50 border-yellow-200 text-yellow-700", icon: "⏳" },
    failed:    { label: "Payment Failed",     color: "bg-red-50 border-red-200 text-red-600", icon: "✕" },
    cancelled: { label: "Order Cancelled",    color: "bg-gray-50 border-gray-200 text-gray-600", icon: "—" },
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-10">

        {loading && (
          <div className="space-y-4 animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3" />
            <div className="h-48 bg-gray-200 rounded-xl" />
            <div className="h-32 bg-gray-200 rounded-xl" />
          </div>
        )}

        {!loading && !order && (
          <div className="text-center py-20 text-gray-400">
            <p className="text-4xl mb-3">🔍</p>
            <p>Order not found.</p>
            <Link href="/" className="text-indigo-600 hover:underline text-sm mt-2 inline-block">
              Back to store
            </Link>
          </div>
        )}

        {!loading && order && (() => {
          const status = statusConfig[order.status] ?? statusConfig.pending;
          return (
            <div className="space-y-6">
              {/* Status banner */}
              <div className={`border rounded-xl px-5 py-4 flex items-center gap-3 ${status.color}`}>
                <span className="text-2xl font-bold">{status.icon}</span>
                <div>
                  <p className="font-semibold">{status.label}</p>
                  <p className="text-xs opacity-70 mt-0.5">
                    Order #{order._id.slice(-8).toUpperCase()}
                  </p>
                </div>
              </div>

              {/* Items */}
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100">
                  <h2 className="font-semibold text-gray-800">Order Items</h2>
                </div>
                <div className="divide-y divide-gray-100">
                  {order.items.map((item, i) => (
                    <div key={i} className="flex items-center gap-4 px-5 py-4">
                      <div className="w-14 h-14 rounded-lg bg-gray-100 shrink-0 overflow-hidden">
                        {item.image
                          ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          : <span className="flex items-center justify-center h-full text-2xl">👕</span>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate">{item.name}</p>
                        <p className="text-sm text-gray-400">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-semibold text-gray-900">
                        ${(item.price * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Total */}
                <div className="px-5 py-4 border-t border-gray-100 flex justify-between items-center">
                  <span className="font-semibold text-gray-700">Total</span>
                  <span className="text-xl font-bold text-indigo-600">${order.total.toFixed(2)}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <Link href="/"
                  className="flex-1 text-center bg-indigo-600 text-white py-2.5 rounded-lg font-medium hover:bg-indigo-700 transition text-sm">
                  Continue Shopping
                </Link>
                <Link href="/orders"
                  className="flex-1 text-center bg-gray-100 text-gray-700 py-2.5 rounded-lg font-medium hover:bg-gray-200 transition text-sm">
                  My Orders
                </Link>
              </div>
            </div>
          );
        })()}
      </main>
    </div>
  );
}
