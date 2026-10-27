import { cartProductKey } from "../shared/products/productOptions";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Product } from "../types/vendor";
import { CartToast } from "../components/cart/CartToast";
export interface CartItem {
  product: Product;
  quantity: number;
}
interface CartContextValue {
  checkoutSelection: string[] | null;
  setCheckoutSelection: (keys: string[] | null) => void;
  items: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  addCartItems: (items: CartItem[]) => void;
  increaseQuantity: (productId: string) => void;
  decreaseQuantity: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  getQuantity: (productId: string) => number;
  getItemTotal: (productId: string) => number;
  itemCount: number;
  subtotal: number;
}
const CartContext = createContext<CartContextValue | undefined>(undefined);
interface CartProviderProps {
  children: ReactNode;
}
export function CartProvider({ children }: CartProviderProps) {
  const [checkoutSelection, setCheckoutSelection] = useState<string[] | null>(
    null,
  );
  const [toastProduct, setToastProduct] = useState<Product | null>(null);
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const storedCart = localStorage.getItem("whazzonline-cart");
      return storedCart ? (JSON.parse(storedCart) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    localStorage.setItem("whazzonline-cart", JSON.stringify(items));
  }, [items]);
  useEffect(() => {
    if (!toastProduct) return;
    const timeout = window.setTimeout(() => setToastProduct(null), 4500);
    return () => window.clearTimeout(timeout);
  }, [toastProduct]);
  const addToCart = (product: Product, quantity = 1) => {
    setToastProduct({ ...product });
    setItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => cartProductKey(item.product) === cartProductKey(product),
      );
      if (existingItem) {
        return currentItems.map((item) =>
          cartProductKey(item.product) === cartProductKey(product)
            ? {
                ...item,
                quantity: item.quantity + quantity,
              }
            : item,
        );
      }
      return [
        ...currentItems,
        {
          product,
          quantity,
        },
      ];
    });
  };
  const addCartItems = (incoming: CartItem[]) => {
    setItems((current) => {
      const merged = [...current];
      for (const item of incoming) {
        const index = merged.findIndex(
          (existing) =>
            cartProductKey(existing.product) === cartProductKey(item.product),
        );
        if (index < 0) merged.push(item);
        else
          merged[index] = {
            product: item.product,
            quantity: merged[index].quantity + item.quantity,
          };
      }
      return merged;
    });
  };
  const increaseQuantity = (productId: string) => {
    setItems((currentItems) =>
      currentItems.map((item) =>
        cartProductKey(item.product) === productId
          ? {
              ...item,
              quantity: item.quantity + 1,
            }
          : item,
      ),
    );
  };
  const decreaseQuantity = (productId: string) => {
    setItems((currentItems) =>
      currentItems
        .map((item) =>
          cartProductKey(item.product) === productId
            ? {
                ...item,
                quantity: item.quantity - 1,
              }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };
  const removeFromCart = (productId: string) => {
    setItems((currentItems) =>
      currentItems.filter((item) => cartProductKey(item.product) !== productId),
    );
  };
  const clearCart = () => setItems([]);
  const getQuantity = (productId: string) => {
    return (
      items.find((item) => cartProductKey(item.product) === productId)
        ?.quantity ?? 0
    );
  };
  const getItemTotal = (productId: string) => {
    const item = items.find(
      (item) => cartProductKey(item.product) === productId,
    );
    if (!item) {
      return 0;
    }
    return item.product.price * item.quantity;
  };
  const value = {
    checkoutSelection,
    setCheckoutSelection,
    items,
    addToCart,
    addCartItems,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
    getQuantity,
    getItemTotal,
    itemCount: items.reduce((total, item) => total + item.quantity, 0),
    subtotal: items.reduce(
      (total, item) => total + item.product.price * item.quantity,
      0,
    ),
  };
  return (
    <CartContext.Provider value={value}>
      {children}
      {toastProduct && (
        <CartToast
          product={toastProduct}
          onDismiss={() => setToastProduct(null)}
        />
      )}
    </CartContext.Provider>
  );
}
// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return context;
}
