const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000";

async function request(path, options = {}) {
  const response = await fetch(`${backendUrl}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    cache: "no-store"
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`API ${response.status}: ${errorBody}`);
  }

  return response.json();
}

export function getProducts() {
  return request("/products");
}

export function getProduct(handle) {
  return request(`/products/${handle}`);
}

export function createCart(lines) {
  return request("/cart", {
    method: "POST",
    body: JSON.stringify({ lines })
  });
}

export function createCartWithCustomer(lines, customerAccessToken) {
  return request("/cart", {
    method: "POST",
    body: JSON.stringify({ lines, customerAccessToken })
  });
}

export function getCart(cartId) {
  return request(`/cart/${encodeURIComponent(cartId)}`);
}

export function addCartLines(cartId, lines) {
  return request(`/cart/${encodeURIComponent(cartId)}/lines`, {
    method: "POST",
    body: JSON.stringify({ lines })
  });
}

export function updateCartLine(cartId, lineId, quantity) {
  return request(`/cart/${encodeURIComponent(cartId)}/lines/${encodeURIComponent(lineId)}`, {
    method: "PUT",
    body: JSON.stringify({ quantity })
  });
}

export function removeCartLine(cartId, lineId) {
  return request(`/cart/${encodeURIComponent(cartId)}/lines/${encodeURIComponent(lineId)}`, {
    method: "DELETE"
  });
}

export function loginCustomer(email, password) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
}

export function registerCustomer({ firstName, lastName, email, password }) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ firstName, lastName, email, password })
  });
}

export function getCustomer(token) {
  return request(`/auth/customer?token=${encodeURIComponent(token)}`);
}
