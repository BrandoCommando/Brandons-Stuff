"use client";

import { useEffect, useState } from "react";
import { getCart, removeCartLine, updateCartLine } from "../lib/api";

function formatMoney(money) {
  if (!money) return "";
  const amount = Number(money.amount || 0);
  return `$${amount.toFixed(2)}`;
}

export default function CartClient() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function refreshCart() {
    const cartId = window.localStorage.getItem("cartId");
    if (!cartId) {
      setCart(null);
      setLoading(false);
      return;
    }
    try {
      const nextCart = await getCart(cartId);
      setCart(nextCart);
    } catch (err) {
      setError(err.message || "Could not load cart.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshCart();
  }, []);

  async function changeQuantity(lineId, quantity) {
    if (!cart?.id) return;
    const next = await updateCartLine(cart.id, lineId, quantity);
    setCart(next);
    window.dispatchEvent(new Event("cart-updated"));
  }

  async function removeLine(lineId) {
    if (!cart?.id) return;
    const next = await removeCartLine(cart.id, lineId);
    setCart(next);
    window.dispatchEvent(new Event("cart-updated"));
  }

  if (loading) return <p>Loading cart...</p>;
  if (error) return <p style={{ color: "crimson" }}>{error}</p>;
  if (!cart || cart.lines.length === 0) return <p>Your cart is empty.</p>;

  return (
    <div>
      {cart.lines.map((line) => (
        <div key={line.id} className="card" style={{ marginBottom: "10px", padding: "12px" }}>
          <p>
            <strong>{line.merchandise.product.title}</strong> - {line.merchandise.title}
          </p>
          <p>{formatMoney(line.merchandise.price)}</p>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <button className="button" onClick={() => changeQuantity(line.id, Math.max(1, line.quantity - 1))}>
              -
            </button>
            <span>Qty: {line.quantity}</span>
            <button className="button" onClick={() => changeQuantity(line.id, line.quantity + 1)}>
              +
            </button>
            <button className="button" onClick={() => removeLine(line.id)}>
              Remove
            </button>
          </div>
        </div>
      ))}
      <p>
        <strong>Subtotal:</strong> {formatMoney(cart.cost?.subtotalAmount)}
      </p>
      <a className="button" href={cart.checkoutUrl}>
        Checkout
      </a>
    </div>
  );
}
