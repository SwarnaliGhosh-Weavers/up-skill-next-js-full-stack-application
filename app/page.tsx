"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import AddToCartButton from "@/components/AddToCartButton";
import api from "@/lib/axios";

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  stock: number;
}

const LIMIT = 8;

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Track scroll position for "back to top" button
  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 400);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const fetchProducts = useCallback(async (pageNum: number, append: boolean) => {
    try {
      const { data } = await api.get<{ products: Product[]; hasMore: boolean }>(
        `/products?page=${pageNum}&limit=${LIMIT}`
      );
      setProducts((prev) => {
        const existingIds = new Set(prev.map((p) => p._id));
        const newItems = data.products.filter((p) => !existingIds.has(p._id));
        return append ? [...prev, ...newItems] : data.products;
      });
      setHasMore(data.hasMore);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchProducts(1, false);
  }, []);

  const handleLoadMore = () => {
    if (loadingMore) return;
    const next = page + 1;
    setPage(next);
    setLoadingMore(true);
    fetchProducts(next, true);
  };

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-10">
        <h1 className="text-3xl font-bold mb-2">New Arrivals</h1>
        <p className="text-gray-500 mb-8">Fresh styles, just dropped.</p>

        {/* Skeleton */}
        {loading && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: LIMIT }).map((_, i) => (
              <div key={i} className="bg-gray-200 animate-pulse rounded-xl h-72" />
            ))}
          </div>
        )}

        {/* Empty */}
        {!loading && products.length === 0 && (
          <div className="text-center py-24 text-gray-400">
            <p className="text-5xl mb-4">👕</p>
            <p className="text-lg">No products yet. Check back soon.</p>
          </div>
        )}

        {/* Product grid */}
        {!loading && products.length > 0 && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map((p) => (
                <div
                  key={p._id}
                  className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition overflow-hidden group"
                >
                  <Link href={`/products/${p._id}`}>
                    <div className="bg-gray-100 h-48 flex items-center justify-center overflow-hidden">
                      {p.image ? (
                        <img
                          src={p.image}
                          alt={p.name}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <span className="text-5xl">👕</span>
                      )}
                    </div>
                    <div className="p-4">
                      <span className="text-xs text-indigo-500 font-medium uppercase tracking-wide">
                        {p.category}
                      </span>
                      <h2 className="font-semibold text-gray-900 mt-1 truncate">{p.name}</h2>
                      <p className="text-gray-400 text-sm mt-1 line-clamp-2">{p.description}</p>
                      <div className="flex items-center justify-between mt-3">
                        <span className="text-lg font-bold text-indigo-600">${p.price}</span>
                        <span className="text-xs text-gray-400">{p.stock} left</span>
                      </div>
                    </div>
                  </Link>
                  <div className="px-4 pb-4">
                    <AddToCartButton productId={p._id} />
                  </div>
                </div>
              ))}

              {/* Loading more skeletons */}
              {loadingMore && Array.from({ length: LIMIT }).map((_, i) => (
                <div key={`sk-${i}`} className="bg-gray-200 animate-pulse rounded-xl h-72" />
              ))}
            </div>

            {/* Load More button */}
            {hasMore && !loadingMore && (
              <div className="flex justify-center mt-10">
                <button
                  onClick={handleLoadMore}
                  className="bg-indigo-600 text-white px-8 py-2.5 rounded-lg font-medium hover:bg-indigo-700 transition"
                >
                  Load More
                </button>
              </div>
            )}

            {!hasMore && products.length > LIMIT && (
              <p className="text-center text-gray-400 text-sm mt-10">
                You've seen all products.
              </p>
            )}
          </>
        )}
      </main>

      {/* Scroll to top button */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 bg-indigo-600 text-white w-10 h-10 rounded-full shadow-lg hover:bg-indigo-700 transition flex items-center justify-center text-lg z-50"
          aria-label="Scroll to top"
        >
          ↑
        </button>
      )}
    </div>
  );
}
