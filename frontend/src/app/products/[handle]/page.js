import Image from "next/image";
import VariantSelector from "../../../components/VariantSelector";
import { getProduct } from "../../../lib/api";

export const revalidate = 0;

export default async function ProductPage({ params }) {
  const product = await getProduct(params.handle);

  return (
    <main>
      <a href="/">Back to products</a>
      <h1>{product.title}</h1>
      {product.featuredImage?.url && (
        <div style={{ width: "100%" }}>
          <Image
            src={product.featuredImage.url}
            alt={product.featuredImage.altText || product.title}
            width={product.featuredImage.width || 920}
            height={product.featuredImage.height || 540}
            sizes="(max-width: 980px) 100vw, 980px"
            style={{ width: "100%", height: "auto", objectFit: "contain" }}
            priority
          />
        </div>
      )}
      <p>{product.description}</p>
      {product.variants.length > 1 ? <h2>Variants</h2> : null}
      <VariantSelector variants={product.variants} />
    </main>
  );
}
