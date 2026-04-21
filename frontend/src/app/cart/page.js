import CartClient from "../../components/CartClient";

export default function CartPage() {
  return (
    <main>
      <a href="/">Back to products</a>
      <h1>Your cart</h1>
      <CartClient />
    </main>
  );
}
