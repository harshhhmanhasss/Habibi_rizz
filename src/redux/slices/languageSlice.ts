import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { fetchData } from '../../service/ApiService';
import ENDPOINTS from '../../service/ApiEndpoints';
import { languageOptions } from '../../utils/Seeds';

export interface Language {
  value: string;
  label: string;
  subtitle?: string;
}

export interface LanguageState {
  languages: Language[];
  loading: boolean;
  error: string | null;
}

const initialState: LanguageState = {
  languages: languageOptions.filter(l => l.value !== 'arbz'),
  loading: false,
  error: null,
};

export const fetchLanguages = createAsyncThunk(
  'language/fetchLanguages',
  async (deviceId: string | undefined, { rejectWithValue }) => {
    try {
      const response = await fetchData<any>(
        ENDPOINTS.getLanguages,
        undefined,
        { 'x-device-id': deviceId }
      );
      const apiLangs = response?.data?.data;
      if (Array.isArray(apiLangs) && apiLangs.length > 0) {
        return apiLangs;
      } else {
        // Return fallback languages
        return languageOptions.filter(l => l.value !== 'arbz');
      }
    } catch (error: any) {
      console.error('Failed to fetch languages:', error);
      // Return fallback languages on error
      return languageOptions.filter(l => l.value !== 'arbz');
    }
  }
);

const languageSlice = createSlice({
  name: 'language',
  initialState,
  reducers: {
    setLanguages: (state, action: PayloadAction<Language[]>) => {
      state.languages = action.payload;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchLanguages.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLanguages.fulfilled, (state, action: PayloadAction<Language[]>) => {
        state.languages = action.payload;
        state.loading = false;
      })
      .addCase(fetchLanguages.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch languages';
      });
  },
});

export const { setLanguages } = languageSlice.actions;

export default languageSlice.reducer;
