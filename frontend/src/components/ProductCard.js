import Image from "next/image";
import Link from "next/link";

function formatMoney(price) {
  if (!price) return "";
  const amount = Number(price.amount || 0);
  return `$${amount.toFixed(2)}`;
}

export default function ProductCard({ product }) {
  return (
    <Link href={`/products/${product.handle}`} className="card">
      {product.featuredImage?.url && (
        <Image
          src={product.featuredImage.url}
          alt={product.featuredImage.altText || product.title}
          width={480}
          height={320}
          style={{ width: "100%", height: "200px", objectFit: "cover" }}
        />
      )}
      <div className="card-content">
        <h3>{product.title}</h3>
        <p>{formatMoney(product.priceRange?.minVariantPrice)}</p>
      </div>
    </Link>
  );
}
