import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [],
  isReturnMode: false
};

const returnSlice = createSlice({
  name: 'return',
  initialState,
  reducers: {
    setReturnItems(state, action) {
      state.items = action.payload;
      state.isReturnMode = true;
    },
    toggleReturnItem(state, action) {
      const item = state.items.find(i => i.itemSKU === action.payload);
      if (item) {
        item.isSelectedForReturn = !item.isSelectedForReturn;
      }
    },
    clearReturnItems(state) {
      state.items = [];
      state.isReturnMode = false;
    }
  }
});

export const { setReturnItems, toggleReturnItem, clearReturnItems } = returnSlice.actions;
export default returnSlice.reducer;