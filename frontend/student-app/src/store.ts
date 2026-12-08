import { configureStore } from '@reduxjs/toolkit'
import { createSlice } from '@reduxjs/toolkit'

// Placeholder reducer to satisfy Redux requirements
const placeholderSlice = createSlice({
  name: 'placeholder',
  initialState: {},
  reducers: {}
})

export const store = configureStore({
  reducer: {
    placeholder: placeholderSlice.reducer
  }
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
