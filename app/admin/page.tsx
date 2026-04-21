"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getDashboardStats, DashboardStats } from "@/actions/dashboard";

export default function AdminDashboard() {
  // `stats` holds the dashboard data (null = not loaded yet)
  // `setStats` updates it once the server action returns
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    // getDashboardStats() is a server action — runs on the server, not in the browser.
    // It queries MongoDB directly and returns the result.
    // .then(setStats) stores the result in state, triggering a re-render to show the numbers.
    // Empty dependency array [] means this runs once — when the component first mounts.
    getDashboardStats().then(setStats);
  }, []);

  const cards = [
    { label: "Total Products", value: stats?.totalProducts ?? "—", icon: "👕", color: "bg-indigo-50 text-indigo-600" },
    { label: "Total Stock",    value: stats?.totalStock    ?? "—", icon: "📦", color: "bg-green-50 text-green-600" },
    { label: "Categories",     value: stats?.categories    ?? "—", icon: "🏷️", color: "bg-yellow-50 text-yellow-600" },
  ];

  return (
    <div>
      <p className="text-gray-500 text-sm mb-8">Welcome back. Here's what's going on in your store.</p>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
        {cards.map((card) => (
          <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-6 flex items-center gap-4 shadow-sm">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${card.color}`}>
              {card.icon}
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{card.value}</p>
              <p className="text-sm text-gray-500">{card.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <h2 className="text-base font-semibold text-gray-800 mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/products/new"
            className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition">
            + Add Product
          </Link>
          <Link href="/"
            className="bg-gray-100 text-gray-700 px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-200 transition">
            View Store →
          </Link>
        </div>
      </div>
    </div>
  );
}
