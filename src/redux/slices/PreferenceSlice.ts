import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { PersonalityTrait } from '../../typings/type';

export interface PreferencesState {
  genZMode: boolean;
  selectedTrait: PersonalityTrait | null;
  selectedLanguage: string | null;
  selectedDialect: string | null;
  selectedGender: 'MALE' | 'FEMALE' | null;
  appLanguage: 'en' | 'ar' | 'arbz';
}

const initialState: PreferencesState = {
  genZMode: undefined,
  selectedTrait: null,
  selectedLanguage: null,
  selectedDialect: null,
  selectedGender: 'MALE',
  appLanguage: 'en',
};

const PreferenceSlice = createSlice({
  name: 'preferences',
  initialState,
  reducers: {
    setPreferences: (
      state,
      action: PayloadAction<Partial<PreferencesState>>,
    ) => {
      return { ...state, ...action.payload };
    },
    resetPreferences: () => initialState,
  },
});

export const { setPreferences, resetPreferences } = PreferenceSlice.actions;

export default PreferenceSlice.reducer;
