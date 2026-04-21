"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getCart } from "../lib/api";

export default function FloatingCartButton() {
  const [quantity, setQuantity] = useState(0);

  async function refreshQuantity() {
    const cartId = window.localStorage.getItem("cartId");
    if (!cartId) {
      setQuantity(0);
      return;
    }

    try {
      const cart = await getCart(cartId);
      setQuantity(cart.totalQuantity || 0);
    } catch (_err) {
      setQuantity(0);
    }
  }

  useEffect(() => {
    refreshQuantity();

    function onCartUpdated() {
      refreshQuantity();
    }

    window.addEventListener("cart-updated", onCartUpdated);
    window.addEventListener("storage", onCartUpdated);

    return () => {
      window.removeEventListener("cart-updated", onCartUpdated);
      window.removeEventListener("storage", onCartUpdated);
    };
  }, []);

  if (!quantity) return null;

  return (
    <Link href="/cart" className="floating-cart-button" aria-label={`Open cart with ${quantity} items`}>
      <span style={{ fontSize: "20px" }}>🛒</span>
      <span className="floating-cart-badge">{quantity}</span>
    </Link>
  );
}
