import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PersonalityTrait } from '../../typings/type';

const PICKUP_PREFERENCES_KEY = '@pickup_preferences';

export interface PickupPreferencesState {
  language: string;
  dialect: string | null;
  trait: PersonalityTrait | null;
  gender: string;
  genZMode: boolean;
}

const initialState: PickupPreferencesState = {
  language: '',
  dialect: null,
  trait: null,
  gender: 'male',
  genZMode: false,
};

// Load preferences from AsyncStorage
export const loadPickupPreferences = createAsyncThunk(
  'pickupPreferences/load',
  async () => {
    try {
      const stored = await AsyncStorage.getItem(PICKUP_PREFERENCES_KEY);
      if (stored) {
        return JSON.parse(stored) as PickupPreferencesState;
      }
      return initialState;
    } catch (error) {
      console.error('Failed to load pickup preferences:', error);
      return initialState;
    }
  }
);

// Save preferences to AsyncStorage
export const savePickupPreferences = createAsyncThunk(
  'pickupPreferences/save',
  async (preferences: Partial<PickupPreferencesState>, { getState }) => {
    try {
      const state = getState() as { pickupPreferences: PickupPreferencesState };
      let updated = { ...state.pickupPreferences, ...preferences };
      if (updated.language === 'en') {
        updated.dialect = '';
      }
      await AsyncStorage.setItem(PICKUP_PREFERENCES_KEY, JSON.stringify(updated));
      return updated;
    } catch (error) {
      console.error('Failed to save pickup preferences:', error);
      throw error;
    }
  }
);

const pickupPreferencesSlice = createSlice({
  name: 'pickupPreferences',
  initialState,
  reducers: {
    setPickupPreferences: (state, action: PayloadAction<Partial<PickupPreferencesState>>) => {
      let updated = { ...state, ...action.payload };
      if (updated.language === 'en') {
        updated.dialect = '';
      }
      return updated;
    },
    resetPickupPreferences: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadPickupPreferences.fulfilled, (state, action) => {
        return action.payload;
      })
      .addCase(savePickupPreferences.fulfilled, (state, action) => {
        return action.payload;
      });
  },
});

export const { setPickupPreferences, resetPickupPreferences } = pickupPreferencesSlice.actions;

export default pickupPreferencesSlice.reducer;
