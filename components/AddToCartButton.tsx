"use client";

import { useState } from "react";
import { useAppDispatch } from "@/store/hooks";
import { addItem } from "@/store/cartSlice";
import { useAuth } from "@/context/AuthContext";

export default function AddToCartButton({ productId }: { productId: string }) {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");

  const handleClick = async () => {
    if (!user) { window.location.href = "/login"; return; }
    setStatus("loading");
    await dispatch(addItem({ productId }));
    setStatus("done");
    setTimeout(() => setStatus("idle"), 1500);
  };

  return (
    <button
      onClick={handleClick}
      disabled={status === "loading"}
      className="w-full mt-3 bg-indigo-600 text-white text-sm py-2 rounded-lg hover:bg-indigo-700 transition disabled:opacity-60"
    >
      {status === "loading" ? "Adding..." : status === "done" ? "✓ Added!" : "Add to Cart"}
    </button>
  );
}
