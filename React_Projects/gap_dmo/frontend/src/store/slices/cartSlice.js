// frontend/src/store/slices/cartSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [],
  totalQuantity: 0,
  totalAmount: 0,
  isReturn: false,
  returnOrderId: null,
  returnItems: null,
  maxQuantities: {},
  paymentType: '',
  returnDate: new Date().toISOString(),
  value: 0,
  isReturnOrder: false,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action) {
      const newItem = action.payload;
      const existingItem = state.items.find(item => item.sku === newItem.sku);

      if (existingItem) {
        if (state.isReturn) {
          const maxQty = state.maxQuantities[newItem.sku] || 0;
          if (existingItem.quantity < maxQty) {
            existingItem.quantity += 1;
          }
        } else {
          existingItem.quantity += 1;
        }
      } else {
        state.items.push({
          ...newItem,
          quantity: 1,
          isReturn: state.isReturn,
          isReturnOrder: false
        });
      }

      recalculateTotals(state);
    },

    removeFromCart(state, action) {
      const itemToRemove = action.payload;
      state.items = state.items.filter(item => item.sku !== itemToRemove.sku);
      recalculateTotals(state);
    },

    updateQuantity(state, action) {
      const { sku, quantity } = action.payload;
      const item = state.items.find(item => item.sku === sku);

      if (item) {
        if (state.isReturn) {
          // For returns, check against original purchase quantity
          // const originalItem = state.returnItems.find(i => i.sku === sku);
          const maxQty = state.maxQuantities[sku] || 0;
          item.quantity = Math.min(quantity, maxQty);
        } else {
          item.quantity = quantity;
        }
      }

      recalculateTotals(state);
    },

    initializeReturn(state, action) {
      const { orderId, paymentType, returnDate, value, items } = action.payload;
      state.isReturn = true;
      state.returnOrderId = orderId;
      state.paymentType = paymentType;
      state.returnDate = returnDate;
      state.value = value;
      state.returnItems = items;
      state.maxQuantities = items.reduce((acc, item) => {
        acc[item.sku] = item.quantity;
        return acc;
      }, {});
      state.items = items.map(item => ({
        ...item,
        isReturn: true,
        isSelectedForReturn: true // Default all items as selected for return
      }));
      recalculateTotals(state);
    },

    toggleReturnItem(state, action) {
      const sku = action.payload;
      const item = state.items.find(item => item.sku === sku);
      if (item) {
        item.isSelectedForReturn = !item.isSelectedForReturn;
        recalculateTotals(state);
      }
    },

    clearCart(state) {
      state.items = [];
      state.totalQuantity = 0;
      state.totalAmount = 0;
    },
    clearRetunCartItems(state) {
      state.items = state.items?.filter(item => !item.isReturnOrder);
      state.totalQuantity = 0;
      state.isReturn = false;
      recalculateTotals(state);
    },

    resetCart(state) {
      return initialState;
    }
  }
});

// Helper function to recalculate totals
const recalculateTotals = (state) => {
  state.totalQuantity = state.items?.reduce((total, item) => {
    if (!state.isReturn || !item.isSelectedForReturn) {
      return total + item.quantity;
    }
    return total;
  }, 0);

  state.totalAmount = state.items.reduce((total, item) => {
    if (!state.isReturn || item.isSelectedForReturn) {
      const itemTotal = item.cost * item.quantity;
      return total + (state.isReturn ? -itemTotal : itemTotal);
    }
    return total;
  }, 0);
};

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  clearCart,
  clearRetunCartItems,
  resetCart,
  initializeReturn,
  toggleReturnItem
} = cartSlice.actions;

export default cartSlice.reducer;