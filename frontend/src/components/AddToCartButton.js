"use client";

import { addCartLines, createCartWithCustomer } from "../lib/api";

export default function AddToCartButton({ variantId }) {
  async function handleAddToCart() {
    const customerToken = window.localStorage.getItem("customerAccessToken");
    const cartId = window.localStorage.getItem("cartId");
    const line = { merchandiseId: variantId, quantity: 1 };

    let cart;
    if (cartId) {
      cart = await addCartLines(cartId, [line]);
    } else {
      cart = await createCartWithCustomer([line], customerToken || undefined);
      window.localStorage.setItem("cartId", cart.id);
    }
    window.dispatchEvent(new Event("cart-updated"));
    window.location.href = "/cart";
  }

  return (
    <button className="button" onClick={handleAddToCart}>
      Add to cart
    </button>
  );
}
