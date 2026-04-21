import ProductCard from "../components/ProductCard";
import { getProducts } from "../lib/api";

export const revalidate = 0;

export default async function HomePage() {
  const { products } = await getProducts();

  return (
    <main>
      <h1>Brandon's Stuff to Sell</h1>
      <p>Browse products from my Shopify store.</p>
      <p>
        <a href="/cart">Cart</a> | <a href="/account">Account</a>
      </p>
      <div className="grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </main>
  );
}
