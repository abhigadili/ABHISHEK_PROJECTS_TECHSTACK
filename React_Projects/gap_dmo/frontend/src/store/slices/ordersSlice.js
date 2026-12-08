import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  orders: [],
  returns: []
}

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    addOrder(state, action) {
      state.orders.push({
        ...action.payload,
        id: Date.now().toString(),
        date: new Date().toISOString(),
        status: 'Processing'
      })
    },
    
    updateOrderStatus(state, action) {
      const { orderId, status } = action.payload
      const order = state.orders.find(order => order.id === orderId)
      if (order) {
        order.status = status
      }
    },
    
    initiateReturn(state, action) {
      const { orderId, items, reason } = action.payload
      state.returns.push({
        id: Date.now().toString(),
        orderId,
        items,
        reason,
        date: new Date().toISOString(),
        status: 'Pending'
      })
    }
  }
})

export const { addOrder, updateOrderStatus, initiateReturn } = ordersSlice.actions
export default ordersSlice.reducer
