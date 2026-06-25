import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { getDataByImageApiResponse } from '../../screens/HomeScreen';

export interface UploadSliceType {
  uploadedImage: string | null;
  imageResponse: getDataByImageApiResponse | null;
  isLoading: boolean;
}

const initialState: UploadSliceType = {
  uploadedImage: null,
  imageResponse: null,
  isLoading: false,
};

const uploadSlice = createSlice({
  name: 'upload',
  initialState,
  reducers: {
    setUploadedImage: (state, action: PayloadAction<string | null>) => {
      state.uploadedImage = action.payload;
    },
    setImageResponse: (
      state,
      action: PayloadAction<getDataByImageApiResponse | null>,
    ) => {
      state.imageResponse = action.payload;
    },
    setUploadLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    resetUploadData: state => {
      state.uploadedImage = null;
      state.imageResponse = null;
      state.isLoading = false;
    },
  },
});

export const {
  setUploadedImage,
  setImageResponse,
  setUploadLoading,
  resetUploadData,
} = uploadSlice.actions;

export default uploadSlice.reducer;
