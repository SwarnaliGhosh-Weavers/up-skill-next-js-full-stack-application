import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import api from "@/lib/axios";

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: CartState = {
  items: [],
  isOpen: false,
  loading: false,
  error: null,
};

// ── Thunks ─────────────────────────────────────────────────────────────────

export const fetchCart = createAsyncThunk("cart/fetch", async () => {
  const { data } = await api.get<CartItem[]>("/cart");
  return data;
});

export const addItem = createAsyncThunk(
  "cart/add",
  async ({ productId, quantity = 1 }: { productId: string; quantity?: number }) => {
    const { data } = await api.post<CartItem[]>("/cart", { productId, quantity });
    return data;
  }
);

export const updateItem = createAsyncThunk(
  "cart/update",
  async ({ productId, quantity }: { productId: string; quantity: number }) => {
    const { data } = await api.patch<CartItem[]>("/cart", { productId, quantity });
    return data;
  }
);

export const clearCart = createAsyncThunk("cart/clear", async () => {
  await api.delete("/cart");
  return [];
});

// ── Slice ───────────────────────────────────────────────────────────────────

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    openCart: (state) => { state.isOpen = true; },
    closeCart: (state) => { state.isOpen = false; },
    resetCart: (state) => { state.items = []; state.isOpen = false; },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchCart.fulfilled, (state, action: PayloadAction<CartItem[]>) => {
      state.items = action.payload;
    });
    builder.addCase(addItem.pending, (state) => { state.loading = true; state.error = null; });
    builder.addCase(addItem.fulfilled, (state, action: PayloadAction<CartItem[]>) => {
      state.items = action.payload;
      state.isOpen = true;
      state.loading = false;
    });
    builder.addCase(addItem.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message ?? "Error";
    });
    builder.addCase(updateItem.fulfilled, (state, action: PayloadAction<CartItem[]>) => {
      state.items = action.payload;
    });
    builder.addCase(clearCart.fulfilled, (state) => {
      state.items = [];
    });
  },
});

export const { openCart, closeCart, resetCart } = cartSlice.actions;
export default cartSlice.reducer;

// ── Selectors ───────────────────────────────────────────────────────────────
export const selectItems = (state: { cart: CartState }) => state.cart.items;
export const selectIsOpen = (state: { cart: CartState }) => state.cart.isOpen;
export const selectLoading = (state: { cart: CartState }) => state.cart.loading;
export const selectTotalItems = (state: { cart: CartState }) =>
  state.cart.items.reduce((sum, i) => sum + i.quantity, 0);
export const selectTotalPrice = (state: { cart: CartState }) =>
  state.cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
