"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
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

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    api.get<Product>(`/products/${id}`)
      .then((r) => setProduct(r.data))
      .catch(() => router.replace("/"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-10">
          <div className="grid md:grid-cols-2 gap-10 animate-pulse">
            <div className="bg-gray-200 rounded-2xl h-96" />
            <div className="space-y-4">
              <div className="h-6 bg-gray-200 rounded w-1/3" />
              <div className="h-8 bg-gray-200 rounded w-2/3" />
              <div className="h-4 bg-gray-100 rounded w-full" />
              <div className="h-4 bg-gray-100 rounded w-4/5" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!product) return null;

  const outOfStock = product.stock === 0;

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-10">

        {/* Breadcrumb */}
        <nav className="text-sm text-gray-400 mb-6 flex items-center gap-2">
          <a href="/" className="hover:text-indigo-600 transition">Home</a>
          <span>/</span>
          <span className="text-gray-600">{product.name}</span>
        </nav>

        <div className="grid md:grid-cols-2 gap-10 bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-10">

          {/* Image */}
          <div className="bg-gray-50 rounded-xl overflow-hidden flex items-center justify-center h-80 md:h-96">
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-8xl">👕</span>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col justify-between">
            <div>
              <span className="text-xs text-indigo-500 font-medium uppercase tracking-widest">
                {product.category}
              </span>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mt-2">
                {product.name}
              </h1>
              <p className="text-3xl font-bold text-indigo-600 mt-3">
                ${product.price.toFixed(2)}
              </p>
              <p className="text-gray-500 text-sm mt-4 leading-relaxed">
                {product.description || "No description available."}
              </p>

              {/* Stock badge */}
              <div className="mt-4">
                {outOfStock ? (
                  <span className="inline-block bg-red-100 text-red-600 text-xs font-medium px-3 py-1 rounded-full">
                    Out of stock
                  </span>
                ) : product.stock <= 10 ? (
                  <span className="inline-block bg-yellow-100 text-yellow-700 text-xs font-medium px-3 py-1 rounded-full">
                    Only {product.stock} left
                  </span>
                ) : (
                  <span className="inline-block bg-green-100 text-green-700 text-xs font-medium px-3 py-1 rounded-full">
                    In stock
                  </span>
                )}
              </div>
            </div>

            {/* Quantity + Add to Cart */}
            {!outOfStock && (
              <div className="mt-8 space-y-4">
                {/* Quantity selector */}
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-gray-700">Qty</span>
                  <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                    <button
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="px-3 py-2 text-gray-600 hover:bg-gray-100 transition text-lg leading-none"
                    >−</button>
                    <span className="px-4 py-2 text-sm font-medium text-gray-900 border-x border-gray-300">
                      {qty}
                    </span>
                    <button
                      onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                      className="px-3 py-2 text-gray-600 hover:bg-gray-100 transition text-lg leading-none"
                    >+</button>
                  </div>
                </div>

                <AddToCartButton productId={product._id} 
                // quantity={qty}
                 />
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
