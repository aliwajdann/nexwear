import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type MediaItem = {
  url: string;
  type: string;
};

type LegacyColor = string | {
  colorCode?: string;
  colorName?: string;
  image?: string;
};

export type CartOption = {
  optionId: string;
  valueId: string;
  name: string;
  value: string;
};

export type CartItem = {
  id: string;
  title: string;
  price: number;
  media: MediaItem[];
  quantity: number;
  selectedColor?: LegacyColor | null;
  selectedSize?: string | null;
  selectedOptions?: CartOption[];
};

type CartSelection = Pick<CartItem, "id" | "selectedOptions" | "selectedColor" | "selectedSize">;
type LineTarget = { lineKey: string };
type QuantityUpdate = (CartSelection | LineTarget) & { quantity: number };

function legacyColorName(color: CartItem["selectedColor"]) {
  return typeof color === "string" ? color : color?.colorName || color?.colorCode || "";
}

export function getCartLineKey(item: CartSelection): string {
  const selections = item.selectedOptions?.length
    ? item.selectedOptions
    : getCartOptionLabels(item).map(({ name, value }) => ({ optionId: name.toLowerCase(), valueId: value }));
  const ids = selections.map(({ optionId, valueId }) => JSON.stringify([optionId, valueId])).sort();
  return JSON.stringify([item.id, ids]);
}

export function getCartOptionLabels(item: Omit<CartSelection, "id">) {
  if (item.selectedOptions?.length) {
    return item.selectedOptions.map(({ name, value }) => ({ name, value }));
  }

  const color = legacyColorName(item.selectedColor);
  const labels: { name: string; value: string }[] = [];
  if (color) labels.push({ name: "Color", value: color });
  if (item.selectedSize) labels.push({ name: "Size", value: item.selectedSize });
  return labels;
}

function loadCart(): CartItem[] {
  if (typeof window === "undefined") return [];

  try {
    const stored = localStorage.getItem("cart");
    if (!stored) return [];
    const loaded = JSON.parse(stored);
    return Array.isArray(loaded) ? loaded : [];
  } catch {
    return [];
  }
}

function saveCart(items: CartItem[]) {
  if (typeof window !== "undefined") {
    localStorage.setItem("cart", JSON.stringify(items));
  }
}

const initialState = { items: loadCart() };

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<CartItem>) => {
      const key = getCartLineKey(action.payload);
      const existing = state.items.find((item) => getCartLineKey(item) === key);

      if (existing) {
        existing.quantity += action.payload.quantity;
        if (action.payload.selectedOptions?.length) {
          existing.selectedOptions = action.payload.selectedOptions;
          existing.media = action.payload.media;
        }
      } else {
        state.items.push(action.payload);
      }

      saveCart(state.items);
    },

    removeFromCart: (state, action: PayloadAction<string | LineTarget>) => {
      const target = action.payload;

      state.items = state.items.filter((item) =>
        typeof target === "string"
          ? item.id !== target
          : getCartLineKey(item) !== target.lineKey,
      );
      saveCart(state.items);
    },

    updateQuantity: (state, action: PayloadAction<QuantityUpdate>) => {
      const target = action.payload;
      const key = "lineKey" in target ? target.lineKey : getCartLineKey(target);
      const item = state.items.find((entry) => getCartLineKey(entry) === key);

      if (item) {
        item.quantity = target.quantity;
        saveCart(state.items);
      }
    },

    clearCart: (state) => {
      state.items = [];
      if (typeof window !== "undefined") {
        localStorage.removeItem("cart");
      }
    },
  },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart } =
  cartSlice.actions;

export default cartSlice.reducer;
