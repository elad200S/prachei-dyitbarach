"use client";

import { useEffect } from "react";
import { useCart } from "@/context/CartContext";

// Empties the cart after a confirmed card payment, and rotates the anonymous
// cart id so the next cart from this browser starts fresh.
export default function ClearCartOnSuccess() {
  const { clearCart } = useCart();

  useEffect(() => {
    clearCart();
    try {
      localStorage.setItem("cart_session_id", crypto.randomUUID());
    } catch {}
    // Run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
