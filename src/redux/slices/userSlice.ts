import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface isUserExistApiResponse {
  _id: string;
  deviceId: string;
  rizzType: string;
  dialect: string;
  language: string;
  gender: string;
  isGenz: boolean;
  isUserExist: boolean;
  isSubscribed: boolean;
}

export interface UserSliceType {
  deviceId: string;
  rizzType: string;
  dialect: string;
  language: string;
  gender: string;
  isGenz: boolean;
  isSubscribed: boolean;
}

export interface UserState {
  userData: UserSliceType | null;
}

const initialState: UserState = {
  userData: null,
};

const UserSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUserData: (state, action: PayloadAction<UserSliceType | null>) => {
      state.userData = action.payload;
    },
  },
});

export const { setUserData } = UserSlice.actions;

export default UserSlice.reducer;
