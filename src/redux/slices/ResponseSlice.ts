import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface ResponseState {
  replies: string[];
  translations: string[];
}

const initialState: ResponseState = {
  replies: [],
  translations: [],
};

const responseSlice = createSlice({
  name: 'response',
  initialState,
  reducers: {
    setResponseData: (
      state,
      action: PayloadAction<{ replies: string[]; translations: string[] }>,
    ) => {
      state.replies = action.payload.replies;
      state.translations = action.payload.translations;
    },
    clearResponseData: state => {
      state.replies = [];
      state.translations = [];
    },
  },
});

export const { setResponseData, clearResponseData } = responseSlice.actions;
export default responseSlice.reducer;
