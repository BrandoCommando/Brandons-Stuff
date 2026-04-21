import "./globals.css";

export const metadata = {
  title: "Headless Shopify Storefront",
  description: "Basic Next.js storefront powered by a Node backend and Shopify."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
