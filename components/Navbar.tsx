"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { openCart, selectTotalItems, resetCart } from "@/store/cartSlice";
import { logoutAction } from "@/actions/auth";

export default function Navbar() {
  const { user, logout, hydrated } = useAuth();
  const dispatch = useAppDispatch();
  const totalItems = useAppSelector(selectTotalItems);

  const handleLogout = async () => {
    logout();
    dispatch(resetCart());
    await logoutAction();
  };

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
      <Link href="/" className="text-xl font-bold text-indigo-600 tracking-tight">
        ThreadShop
      </Link>
      <div className="flex items-center gap-4 text-sm">
        {!hydrated ? (
          <div className="h-5 w-32 bg-gray-100 rounded animate-pulse" />
        ) : user ? (
          <>
            <span className="text-gray-500">
              {user.name}{" "}
              <span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full text-xs font-medium">
                {user.role}
              </span>
            </span>
            {user.role === "admin" && (
              <Link href="/admin/products" className="text-indigo-600 hover:underline font-medium">
                Admin Panel
              </Link>
            )}
            {user.role === "customer" && (
              <Link href="/orders" className="text-gray-600 hover:text-indigo-600 transition">
                My Orders
              </Link>
            )}
            <button
              onClick={() => dispatch(openCart())}
              className="relative p-2 text-gray-600 hover:text-indigo-600 transition"
              aria-label="Open cart"
            >
              🛒
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-indigo-600 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {totalItems > 9 ? "9+" : totalItems}
                </span>
              )}
            </button>
            <button onClick={handleLogout}
              className="bg-gray-800 text-white px-3 py-1.5 rounded-lg hover:bg-gray-700 transition text-sm">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link href="/login" className="hover:underline text-gray-600">Login</Link>
            <Link href="/register"
              className="bg-indigo-600 text-white px-4 py-1.5 rounded-lg hover:bg-indigo-700 transition">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
