# Basic Headless Shopify Store

This repo now contains:

- `backend/`: Node.js + Express API that talks to Shopify Storefront GraphQL API
- `frontend/`: Next.js storefront app that consumes the backend API

## 1) Configure environment variables

### Backend

Copy values into `backend/.env`:

```bash
PORT=4000
SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
SHOPIFY_STOREFRONT_ACCESS_TOKEN=your_storefront_access_token
```

### Frontend

Create `frontend/.env.local`:

```bash
NEXT_PUBLIC_BACKEND_URL=http://localhost:4000
```

## 2) Install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

## 3) Run apps

In separate terminals:

```bash
cd backend && npm run dev
cd frontend && npm run dev
```

Then open <http://localhost:3000>.

## Included storefront features

- Product listing page
- Product details page
- Customer account auth (register + login)
- Persistent cart (create, view, update quantity, remove)
- Redirect to Shopify hosted checkout URL

## New backend auth/cart routes

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/customer?token=...`
- `POST /cart`
- `GET /cart/:cartId`
- `POST /cart/:cartId/lines`
- `PUT /cart/:cartId/lines/:lineId`
- `DELETE /cart/:cartId/lines/:lineId`
