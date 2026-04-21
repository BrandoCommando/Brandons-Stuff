import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { storefrontRequest } from "./shopify.js";

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 4000);

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

function flattenCart(cart) {
  if (!cart) return null;
  return {
    ...cart,
    lines: cart.lines?.edges?.map((edge) => edge.node) || []
  };
}

app.get("/products", async (_req, res) => {
  const query = `
    query Products($first: Int!) {
      products(first: $first) {
        edges {
          node {
            id
            handle
            title
            description
            featuredImage {
              url
              altText
              width
              height
            }
            priceRange {
              minVariantPrice {
                amount
                currencyCode
              }
            }
          }
        }
      }
    }
  `;

  try {
    const data = await storefrontRequest(query, { first: 24 });
    const products = data.products.edges.map((edge) => edge.node);
    res.json({ products });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/products/:handle", async (req, res) => {
  const query = `
    query ProductByHandle($handle: String!) {
      product(handle: $handle) {
        id
        handle
        title
        description
        featuredImage {
          url
          altText
          width
          height
        }
        variants(first: 50) {
          edges {
            node {
              id
              title
              availableForSale
              quantityAvailable
              price {
                amount
                currencyCode
              }
            }
          }
        }
      }
    }
  `;

  try {
    const data = await storefrontRequest(query, { handle: req.params.handle });
    if (!data.product) {
      return res.status(404).json({ error: "Product not found" });
    }

    const variants = data.product.variants.edges.map((edge) => edge.node);
    res.json({ ...data.product, variants });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/cart", async (req, res) => {
  const { lines, customerAccessToken } = req.body;
  const query = `
    mutation CreateCart($input: CartInput!) {
      cartCreate(input: $input) {
        cart {
          id
          checkoutUrl
          totalQuantity
          buyerIdentity {
            email
          }
          lines(first: 50) {
            edges {
              node {
                id
                quantity
                merchandise {
                  ... on ProductVariant {
                    id
                    title
                    product {
                      title
                    }
                    price {
                      amount
                      currencyCode
                    }
                  }
                }
              }
            }
          }
          cost {
            subtotalAmount {
              amount
              currencyCode
            }
            totalAmount {
              amount
              currencyCode
            }
          }
        }
        userErrors {
          field
          message
        }
      }
    }
  `;

  try {
    const data = await storefrontRequest(query, {
      input: {
        lines: lines || [],
        buyerIdentity: customerAccessToken ? { customerAccessToken } : undefined
      }
    });
    const { cartCreate } = data;

    if (cartCreate.userErrors?.length) {
      return res.status(400).json({ errors: cartCreate.userErrors });
    }

    res.status(201).json(flattenCart(cartCreate.cart));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/cart/:cartId", async (req, res) => {
  const query = `
    query GetCart($cartId: ID!) {
      cart(id: $cartId) {
        id
        checkoutUrl
        totalQuantity
        buyerIdentity {
          email
        }
        lines(first: 50) {
          edges {
            node {
              id
              quantity
              merchandise {
                ... on ProductVariant {
                  id
                  title
                  product {
                    title
                  }
                  price {
                    amount
                    currencyCode
                  }
                }
              }
            }
          }
        }
        cost {
          subtotalAmount {
            amount
            currencyCode
          }
          totalAmount {
            amount
            currencyCode
          }
        }
      }
    }
  `;

  try {
    const data = await storefrontRequest(query, { cartId: req.params.cartId });
    if (!data.cart) {
      return res.status(404).json({ error: "Cart not found" });
    }
    res.json(flattenCart(data.cart));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/cart/:cartId/lines", async (req, res) => {
  const query = `
    mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
      cartLinesAdd(cartId: $cartId, lines: $lines) {
        cart {
          id
          checkoutUrl
          totalQuantity
          buyerIdentity {
            email
          }
          lines(first: 50) {
            edges {
              node {
                id
                quantity
                merchandise {
                  ... on ProductVariant {
                    id
                    title
                    product {
                      title
                    }
                    price {
                      amount
                      currencyCode
                    }
                  }
                }
              }
            }
          }
          cost {
            subtotalAmount {
              amount
              currencyCode
            }
            totalAmount {
              amount
              currencyCode
            }
          }
        }
        userErrors {
          field
          message
        }
      }
    }
  `;

  try {
    const data = await storefrontRequest(query, {
      cartId: req.params.cartId,
      lines: req.body.lines || []
    });
    const payload = data.cartLinesAdd;
    if (payload.userErrors?.length) {
      return res.status(400).json({ errors: payload.userErrors });
    }
    res.json(flattenCart(payload.cart));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/cart/:cartId/lines/:lineId", async (req, res) => {
  const query = `
    mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
      cartLinesUpdate(cartId: $cartId, lines: $lines) {
        cart {
          id
          checkoutUrl
          totalQuantity
          buyerIdentity {
            email
          }
          lines(first: 50) {
            edges {
              node {
                id
                quantity
                merchandise {
                  ... on ProductVariant {
                    id
                    title
                    product {
                      title
                    }
                    price {
                      amount
                      currencyCode
                    }
                  }
                }
              }
            }
          }
          cost {
            subtotalAmount {
              amount
              currencyCode
            }
            totalAmount {
              amount
              currencyCode
            }
          }
        }
        userErrors {
          field
          message
        }
      }
    }
  `;

  try {
    const data = await storefrontRequest(query, {
      cartId: req.params.cartId,
      lines: [{ id: req.params.lineId, quantity: Number(req.body.quantity || 1) }]
    });
    const payload = data.cartLinesUpdate;
    if (payload.userErrors?.length) {
      return res.status(400).json({ errors: payload.userErrors });
    }
    res.json(flattenCart(payload.cart));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete("/cart/:cartId/lines/:lineId", async (req, res) => {
  const query = `
    mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
      cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
        cart {
          id
          checkoutUrl
          totalQuantity
          buyerIdentity {
            email
          }
          lines(first: 50) {
            edges {
              node {
                id
                quantity
                merchandise {
                  ... on ProductVariant {
                    id
                    title
                    product {
                      title
                    }
                    price {
                      amount
                      currencyCode
                    }
                  }
                }
              }
            }
          }
          cost {
            subtotalAmount {
              amount
              currencyCode
            }
            totalAmount {
              amount
              currencyCode
            }
          }
        }
        userErrors {
          field
          message
        }
      }
    }
  `;

  try {
    const data = await storefrontRequest(query, {
      cartId: req.params.cartId,
      lineIds: [req.params.lineId]
    });
    const payload = data.cartLinesRemove;
    if (payload.userErrors?.length) {
      return res.status(400).json({ errors: payload.userErrors });
    }
    res.json(flattenCart(payload.cart));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/auth/register", async (req, res) => {
  const { firstName, lastName, email, password } = req.body;
  const createCustomer = `
    mutation CustomerCreate($input: CustomerCreateInput!) {
      customerCreate(input: $input) {
        customer {
          id
          firstName
          lastName
          email
        }
        customerUserErrors {
          code
          field
          message
        }
      }
    }
  `;
  const createToken = `
    mutation CustomerAccessTokenCreate($input: CustomerAccessTokenCreateInput!) {
      customerAccessTokenCreate(input: $input) {
        customerAccessToken {
          accessToken
          expiresAt
        }
        customerUserErrors {
          code
          field
          message
        }
      }
    }
  `;

  try {
    const customerData = await storefrontRequest(createCustomer, {
      input: { firstName, lastName, email, password }
    });
    if (customerData.customerCreate.customerUserErrors?.length) {
      return res.status(400).json({ errors: customerData.customerCreate.customerUserErrors });
    }
    const tokenData = await storefrontRequest(createToken, {
      input: { email, password }
    });
    const tokenPayload = tokenData.customerAccessTokenCreate;
    if (tokenPayload.customerUserErrors?.length) {
      return res.status(400).json({ errors: tokenPayload.customerUserErrors });
    }
    res.status(201).json({
      customer: customerData.customerCreate.customer,
      customerAccessToken: tokenPayload.customerAccessToken
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const createToken = `
    mutation CustomerAccessTokenCreate($input: CustomerAccessTokenCreateInput!) {
      customerAccessTokenCreate(input: $input) {
        customerAccessToken {
          accessToken
          expiresAt
        }
        customerUserErrors {
          code
          field
          message
        }
      }
    }
  `;

  try {
    const data = await storefrontRequest(createToken, { input: { email, password } });
    if (data.customerAccessTokenCreate.customerUserErrors?.length) {
      return res.status(400).json({ errors: data.customerAccessTokenCreate.customerUserErrors });
    }
    res.json({ customerAccessToken: data.customerAccessTokenCreate.customerAccessToken });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/auth/customer", async (req, res) => {
  const token = req.query.token;
  const query = `
    query Customer($customerAccessToken: String!) {
      customer(customerAccessToken: $customerAccessToken) {
        id
        firstName
        lastName
        email
      }
    }
  `;

  if (!token) {
    return res.status(400).json({ error: "Missing token query param" });
  }

  try {
    const data = await storefrontRequest(query, { customerAccessToken: token });
    if (!data.customer) {
      return res.status(404).json({ error: "Customer not found" });
    }
    res.json({ customer: data.customer });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(port, () => {
  console.log(`Backend API running at http://localhost:${port}`);
});
