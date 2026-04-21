"use client";

import { useActionState } from "react";
import Link from "next/link";
import { addProductAction, ProductState } from "@/actions/product";

const initialState: ProductState = {};

const inputCls =
  "w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500";

export default function AddProductPage() {
  const [state, formAction, isPending] = useActionState(addProductAction, initialState);

  return (
    <div className="max-w-2xl">
      <Link
        href="/admin/products"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6"
      >
        ← Back to Products
      </Link>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <h2 className="text-base font-semibold text-gray-800 mb-1">Add New Product</h2>
        <p className="text-sm text-gray-400 mb-6">Fill in the details to add a product to your store.</p>

        {state.error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg mb-5" aria-live="polite">
            {state.error}
          </div>
        )}

        <form action={formAction} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="sm:col-span-2">
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                Product Name <span className="text-red-500">*</span>
              </label>
              <input id="name" name="name" required className={inputCls} placeholder="e.g. Classic White Tee" />
            </div>

            <div>
              <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">
                Price ($) <span className="text-red-500">*</span>
              </label>
              <input id="price" name="price" type="number" min="0" step="0.01" required className={inputCls} placeholder="29.99" />
            </div>

            <div>
              <label htmlFor="stock" className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
              <input id="stock" name="stock" type="number" min="0" className={inputCls} placeholder="100" />
            </div>

            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <input id="category" name="category" className={inputCls} placeholder="e.g. T-Shirts" />
            </div>

            <div>
              <label htmlFor="image" className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
              <input id="image" name="image" className={inputCls} placeholder="https://..." />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                id="description"
                name="description"
                rows={3}
                className={`${inputCls} resize-none`}
                placeholder="Short product description..."
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={isPending}
              className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-indigo-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isPending ? "Adding..." : "Add Product"}
            </button>
            <Link href="/admin/products" className="text-sm text-gray-500 hover:text-gray-700 px-4 py-2.5">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
