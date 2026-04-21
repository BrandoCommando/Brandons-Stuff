import "./globals.css";
import FloatingCartButton from "../components/FloatingCartButton";

export const metadata = {
  title: "Brandon's Headless Shopify Storefront",
  description: "Basic Next.js storefront powered by a Node backend and Shopify."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <FloatingCartButton />
      </body>
    </html>
  );
}
