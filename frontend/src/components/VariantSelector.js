"use client";

import { useMemo, useState } from "react";
import AddToCartButton from "./AddToCartButton";

function formatMoney(price) {
  if (!price) return "";
  const amount = Number(price.amount || 0);
  return `$${amount.toFixed(2)}`;
}

export default function VariantSelector({ variants }) {
  const [selectedVariantId, setSelectedVariantId] = useState(variants[0]?.id || "");

  const selectedVariant = useMemo(
    () => variants.find((variant) => variant.id === selectedVariantId),
    [selectedVariantId, variants]
  );

  if (!variants.length) {
    return <p>No variants found.</p>;
  }

  if (variants.length === 1) {
    const onlyVariant = variants[0];
    return (
      <div className="card" style={{ padding: "12px" }}>
        <p>{formatMoney(onlyVariant.price)}</p>
        <p>{onlyVariant.availableForSale ? "In stock" : "Out of stock"}</p>
        {onlyVariant.availableForSale ? (
          <AddToCartButton variantId={onlyVariant.id} />
        ) : (
          <button className="button" disabled>
            Unavailable
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="card" style={{ padding: "12px" }}>
      <label htmlFor="variant-select">
        <strong>Choose a variant</strong>
      </label>
      <br />
      <br />
      <select
        id="variant-select"
        value={selectedVariantId}
        onChange={(e) => setSelectedVariantId(e.target.value)}
      >
        {variants.map((variant) => (
          <option key={variant.id} value={variant.id}>
            {variant.title} - {formatMoney(variant.price)} {variant.availableForSale ? "" : "(Out of stock)"}
          </option>
        ))}
      </select>
      {selectedVariant ? (
        <div style={{ marginTop: "12px" }}>
          <p>{selectedVariant.availableForSale ? "In stock" : "Out of stock"}</p>
          {selectedVariant.availableForSale ? (
            <AddToCartButton variantId={selectedVariant.id} />
          ) : (
            <button className="button" disabled>
              Unavailable
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}
