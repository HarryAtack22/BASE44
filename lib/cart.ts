import { cookies } from "next/headers";

/**
 * Cart stored in an http-only cookie as JSON.
 * Keeps the portal stateless — no server-side cart table needed.
 */

export type CartLine = { productId: string; quantity: number };
export type Cart = { lines: CartLine[] };

const COOKIE = "wb_cart";

export function readCart(): Cart {
  const raw = cookies().get(COOKIE)?.value;
  if (!raw) return { lines: [] };
  try {
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      Array.isArray(parsed.lines) &&
      parsed.lines.every(
        (l: unknown) =>
          typeof l === "object" &&
          l !== null &&
          typeof (l as CartLine).productId === "string" &&
          typeof (l as CartLine).quantity === "number"
      )
    ) {
      return parsed as Cart;
    }
  } catch {
    // fallthrough
  }
  return { lines: [] };
}

export function writeCart(cart: Cart) {
  cookies().set(COOKIE, JSON.stringify(cart), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export function clearCart() {
  cookies().delete(COOKIE);
}

export function addToCart(productId: string, quantity = 1) {
  const cart = readCart();
  const existing = cart.lines.find((l) => l.productId === productId);
  if (existing) existing.quantity += quantity;
  else cart.lines.push({ productId, quantity });
  writeCart(cart);
  return cart;
}

export function updateCartLine(productId: string, quantity: number) {
  const cart = readCart();
  if (quantity <= 0) {
    cart.lines = cart.lines.filter((l) => l.productId !== productId);
  } else {
    const existing = cart.lines.find((l) => l.productId === productId);
    if (existing) existing.quantity = quantity;
    else cart.lines.push({ productId, quantity });
  }
  writeCart(cart);
  return cart;
}

export function cartCount(cart: Cart) {
  return cart.lines.reduce((n, l) => n + l.quantity, 0);
}
