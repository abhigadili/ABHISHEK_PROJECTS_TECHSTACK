import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { fetchProducts } from './productsSlice';
import { extractBrands } from '../../utils/extractBrands'

export const fetchBrands = createAsyncThunk(
  'brands/fetchBrands',
  async () => []
)

const initialState = {
  brands: [],
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null
}

const fetchBrandsSlice = createSlice({
  name: 'brands',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.brands = extractBrands(action.payload);
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message
      })

  }
})

export default fetchBrandsSlice.reducer
