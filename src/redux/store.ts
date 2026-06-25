import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import preferencesReducer from './slices/PreferenceSlice';
import userReducer from './slices/userSlice';
import uploadReducer from './slices/UploadSlice';
import manualEntryReducer from './slices/ManualEntrySlice';
import responseReducer from './slices/ResponseSlice';
import languageReducer from './slices/languageSlice';
import pickupPreferencesReducer from './slices/pickupPreferencesSlice';
import influencerReducer from './slices/influencerData';

export const store = configureStore({
  reducer: {
    preferences: preferencesReducer,
    user: userReducer,
    upload: uploadReducer,
    manualEntry: manualEntryReducer,
    response: responseReducer,
    language: languageReducer,
    pickupPreferences: pickupPreferencesReducer,
    influencer: influencerReducer,
  },
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
