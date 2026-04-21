"use client";

import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  closeCart, fetchCart, updateItem, clearCart,
  selectItems, selectIsOpen, selectLoading, selectTotalPrice,
} from "@/store/cartSlice";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/axios";

export default function CartDrawer() {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const items = useAppSelector(selectItems);
  const isOpen = useAppSelector(selectIsOpen);
  const loading = useAppSelector(selectLoading);
  const totalPrice = useAppSelector(selectTotalPrice);
  const [checkingOut, setCheckingOut] = useState(false);

  useEffect(() => {
    if (isOpen && user) dispatch(fetchCart());
  }, [isOpen, user]);

  const handleCheckout = async () => {
    setCheckingOut(true);
    try {
      const { data } = await api.post<{ url: string }>("/checkout");
      window.location.href = data.url; // redirect to Stripe
    } catch {
      setCheckingOut(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-40" onClick={() => dispatch(closeCart())} />

      <div className="fixed right-0 top-0 h-full w-full max-w-sm bg-white shadow-xl z-50 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">
            Your Cart{" "}
            {items.length > 0 && <span className="text-gray-400 font-normal">({items.length} items)</span>}
          </h2>
          <button onClick={() => dispatch(closeCart())} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {!user && (
            <p className="text-center text-gray-400 text-sm mt-10">
              Please <a href="/login" className="text-indigo-600 hover:underline">login</a> to view your cart.
            </p>
          )}

          {user && items.length === 0 && (
            <div className="text-center mt-16 text-gray-400">
              <p className="text-4xl mb-3">🛒</p>
              <p className="text-sm">Your cart is empty.</p>
            </div>
          )}

          {user && items.map((item) => (
            <div key={item.productId} className="flex gap-3 items-start">
              <div className="w-16 h-16 rounded-lg bg-gray-100 shrink-0 overflow-hidden">
                {item.image
                  ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  : <span className="flex items-center justify-center h-full text-2xl">👕</span>}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                <p className="text-sm text-indigo-600 font-semibold">${item.price.toFixed(2)}</p>
                <div className="flex items-center gap-2 mt-2">
                  <button
                    onClick={() => dispatch(updateItem({ productId: item.productId, quantity: item.quantity - 1 }))}
                    disabled={loading || item.quantity <= 1}
                    className="w-6 h-6 rounded border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-40 text-sm flex items-center justify-center"
                  >−</button>
                  <span className="text-sm w-5 text-center">{item.quantity}</span>
                  <button
                    onClick={() => dispatch(updateItem({ productId: item.productId, quantity: item.quantity + 1 }))}
                    disabled={loading}
                    className="w-6 h-6 rounded border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-40 text-sm flex items-center justify-center"
                  >+</button>
                </div>
              </div>

              <button
                onClick={() => dispatch(updateItem({ productId: item.productId, quantity: 0 }))}
                disabled={loading}
                className="text-gray-300 hover:text-red-400 transition text-lg mt-0.5"
              >✕</button>
            </div>
          ))}
        </div>

        {/* Footer */}
        {user && items.length > 0 && (
          <div className="px-5 py-4 border-t border-gray-100 space-y-3">
            <div className="flex justify-between text-sm font-semibold text-gray-900">
              <span>Total</span>
              <span>${totalPrice.toFixed(2)}</span>
            </div>
            <button
              onClick={handleCheckout}
              disabled={loading || checkingOut}
              className="w-full bg-indigo-600 text-white py-2.5 rounded-lg font-medium hover:bg-indigo-700 transition text-sm disabled:opacity-60"
            >
              {checkingOut ? "Redirecting to payment..." : "Checkout"}
            </button>
            <button
              onClick={() => dispatch(clearCart())}
              disabled={loading}
              className="w-full text-sm text-gray-400 hover:text-red-500 transition"
            >
              Clear cart
            </button>
          </div>
        )}
      </div>
    </>
  );
}
