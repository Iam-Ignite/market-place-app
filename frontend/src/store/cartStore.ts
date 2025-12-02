import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface CartItem {
  serviceId: string;
  serviceName: string;
  price: number;
  quantity: number;
}

export interface Cart {
  providerId: string;
  providerName: string;
  items: CartItem[];
}

interface CartState {
  cart: Cart | null;
  isLoading: boolean;

  // Getters
  items: CartItem[];

  // Actions
  addItem: (
    providerId: string,
    providerName: string,
    serviceId: string,
    serviceName: string,
    price: number,
    quantity?: number
  ) => Promise<void>;
  removeItem: (serviceId: string) => Promise<void>;
  updateQuantity: (serviceId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  loadCart: () => Promise<void>;
  getTotalPrice: () => number;
  getTotalItems: () => number;
}

const CART_STORAGE_KEY = '@cart';

export const useCartStore = create<CartState>((set, get) => ({
  cart: null,
  isLoading: true,
  items: [],

  addItem: async (providerId, providerName, serviceId, serviceName, price, quantity = 1) => {
    const currentCart = get().cart;

    // If cart exists and is from a different provider, clear it first
    if (currentCart && currentCart.providerId !== providerId) {
      // In a real app, you might want to confirm with the user before clearing
      await get().clearCart();
    }

    let newCart: Cart;

    if (!currentCart || currentCart.providerId !== providerId) {
      // Create new cart for this provider
      newCart = {
        providerId,
        providerName,
        items: [{ serviceId, serviceName, price, quantity }],
      };
    } else {
      // Add to existing cart
      const existingItemIndex = currentCart.items.findIndex(
        (item) => item.serviceId === serviceId
      );

      if (existingItemIndex >= 0) {
        // Item already exists, increment quantity
        const updatedItems = [...currentCart.items];
        updatedItems[existingItemIndex].quantity += quantity;
        newCart = { ...currentCart, items: updatedItems };
      } else {
        // Add new item
        newCart = {
          ...currentCart,
          items: [...currentCart.items, { serviceId, serviceName, price, quantity }],
        };
      }
    }

    await AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(newCart));
    set({ cart: newCart, items: newCart.items });
  },

  removeItem: async (serviceId) => {
    const currentCart = get().cart;
    if (!currentCart) return;

    const updatedItems = currentCart.items.filter((item) => item.serviceId !== serviceId);

    if (updatedItems.length === 0) {
      // Cart is empty, clear it
      await get().clearCart();
    } else {
      const newCart = { ...currentCart, items: updatedItems };
      await AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(newCart));
      set({ cart: newCart, items: newCart.items });
    }
  },

  updateQuantity: async (serviceId, quantity) => {
    const currentCart = get().cart;
    if (!currentCart) return;

    if (quantity <= 0) {
      // Remove item if quantity is 0 or less
      await get().removeItem(serviceId);
      return;
    }

    const updatedItems = currentCart.items.map((item) =>
      item.serviceId === serviceId ? { ...item, quantity } : item
    );

    const newCart = { ...currentCart, items: updatedItems };
    await AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(newCart));
    set({ cart: newCart, items: newCart.items });
  },

  clearCart: async () => {
    await AsyncStorage.removeItem(CART_STORAGE_KEY);
    set({ cart: null, items: [] });
  },

  loadCart: async () => {
    try {
      const cartStr = await AsyncStorage.getItem(CART_STORAGE_KEY);

      if (cartStr) {
        const cart = JSON.parse(cartStr);
        set({ cart, items: cart.items, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('Error loading cart:', error);
      set({ isLoading: false });
    }
  },

  getTotalPrice: () => {
    const cart = get().cart;
    if (!cart) return 0;

    return cart.items.reduce((total, item) => total + item.price * item.quantity, 0);
  },

  getTotalItems: () => {
    const cart = get().cart;
    if (!cart) return 0;

    return cart.items.reduce((total, item) => total + item.quantity, 0);
  },
}));
