import { HolisticProduct } from "./products";

export interface CartItem {
  product: HolisticProduct;
  quantity: number;
}

const CART_STORAGE_KEY = "msh_shopping_cart";

export const getStoredCart = (): CartItem[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.warn("Error loading cart from storage", e);
  }
  return [];
};

const saveStoredCart = (cart: CartItem[]): void => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    window.dispatchEvent(new Event("msh_cart_updated"));
  } catch (e) {
    console.warn("Error saving cart to storage", e);
  }
};

export const addToCart = (product: HolisticProduct, quantity: number = 1): CartItem[] => {
  const current = getStoredCart();
  const index = current.findIndex((item) => item.product.id === product.id);
  let updated: CartItem[];
  if (index >= 0) {
    updated = current.map((item, idx) =>
      idx === index ? { ...item, quantity: item.quantity + quantity } : item
    );
  } else {
    updated = [...current, { product, quantity: Math.max(1, quantity) }];
  }
  saveStoredCart(updated);
  return updated;
};

export const updateCartQuantity = (productId: string, quantity: number): CartItem[] => {
  const current = getStoredCart();
  let updated: CartItem[];
  if (quantity <= 0) {
    updated = current.filter((item) => item.product.id !== productId);
  } else {
    updated = current.map((item) =>
      item.product.id === productId ? { ...item, quantity } : item
    );
  }
  saveStoredCart(updated);
  return updated;
};

export const removeFromCart = (productId: string): CartItem[] => {
  const current = getStoredCart();
  const updated = current.filter((item) => item.product.id !== productId);
  saveStoredCart(updated);
  return updated;
};

export const clearCart = (): void => {
  saveStoredCart([]);
};

export const getCartTotalCount = (cart: CartItem[]): number => {
  return cart.reduce((acc, item) => acc + item.quantity, 0);
};

export const getCartTotalPrice = (cart: CartItem[]): number => {
  return cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
};
