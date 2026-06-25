import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface ManualEntryState {
  message: string;
  context: string;
}

const initialState: ManualEntryState = {
  message: '',
  context: '',
};

const manualEntrySlice = createSlice({
  name: 'manualEntry',
  initialState,
  reducers: {
    setManualMessage: (state, action: PayloadAction<string>) => {
      state.message = action.payload;
    },
    setManualContext: (state, action: PayloadAction<string>) => {
      state.context = action.payload;
    },
    resetManualEntry: state => {
      state.message = '';
      state.context = ''; 
    },
  },
});

export const { setManualMessage, setManualContext, resetManualEntry } =
  manualEntrySlice.actions;

export default manualEntrySlice.reducer;
