import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface InfluencerSliceType {
  name: string;
  email: string;
  instagram: string;
  tiktok: string;
  accessType: string;
  expiryDate: any;
}

export interface InfluencerState {
  influencerData: InfluencerSliceType | null;
  isFromInfluencerLink?: boolean;
  inviteToken?: string | null;
}

const initialState: InfluencerState = {
  influencerData: null,
  isFromInfluencerLink: false,
  inviteToken: null,
};

const InfluencerSlice = createSlice({
  name: 'influencer',
  initialState,
  reducers: {
    setInfluencerData: (
      state,
      action: PayloadAction<InfluencerSliceType | null>,
    ) => {
      state.influencerData = action.payload;
    },
    setIsFromInfluencerLink: (state, action: PayloadAction<boolean>) => {
      state.isFromInfluencerLink = action.payload;
    },
    setINviteToken: (state, action: PayloadAction<string | null>) => {
      state.inviteToken = action.payload;
    },
  },
});

export const { setInfluencerData, setIsFromInfluencerLink, setINviteToken } =
  InfluencerSlice.actions;
export default InfluencerSlice.reducer;
