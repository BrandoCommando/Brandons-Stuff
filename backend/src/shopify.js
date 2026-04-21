const STOREFRONT_API_VERSION = "2025-01";

function requiredEnv(name, aliases = []) {
  const value = process.env[name] || aliases.map((key) => process.env[key]).find(Boolean);
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

function getShopifyEndpoint() {
  const domain = requiredEnv("SHOPIFY_STORE_DOMAIN", ["SHOPIFY_SHOP_DOMAIN"]);
  return `https://${domain}/api/${STOREFRONT_API_VERSION}/graphql.json`;
}

export async function storefrontRequest(query, variables = {}) {
  const endpoint = getShopifyEndpoint();
  const token = requiredEnv("SHOPIFY_STOREFRONT_ACCESS_TOKEN", ["STOREFRONT_TOKEN"]);

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": token
    },
    body: JSON.stringify({ query, variables })
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Shopify request failed: ${response.status} ${body}`);
  }

  const payload = await response.json();

  if (payload.errors?.length) {
    throw new Error(`Shopify GraphQL errors: ${JSON.stringify(payload.errors)}`);
  }

  return payload.data;
}
