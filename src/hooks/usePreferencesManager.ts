import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import i18n from '../Localization/i18n';
import { setPreferences } from '../redux/slices/PreferenceSlice';
import { useAppSelector } from '../redux/store';
import ENDPOINTS from '../service/ApiEndpoints';
import { patchData } from '../service/ApiService';
import { PersonalityTrait } from '../typings/type';
import { showCustomToast } from '../utils/Helpers';

export interface UpdateUserPreferencesApiPayload {
  language?: string;
  dialect?: string;
  rizzType?: string;
  gender?: string;
  isGenz?: boolean;
}

interface PreferencesManagerState {
  isLanguageModalVisible: boolean;
  isDialectModalVisible: boolean;
  isTraitsModalVisible: boolean;
  isUpdating: boolean;
  errorField: 'trait' | 'language' | 'dialect' | null;
  hasPreferencesChanged: boolean;
}

/**
 * Unified Preferences Manager Hook
 * Centralizes all preference logic including:
 * - Redux state management
 * - Modal visibility
 * - API synchronization (automatic on preference change)
 * - Preference validation
 * - Error handling
 *
 * NOTE: Preference updates are synced to API immediately
 * Result generation data is cleared when preferences change
 */
export const usePreferencesManager = () => {
  const dispatch = useDispatch();

  // Redux selectors
  const preferences = useAppSelector(state => state.preferences);
  const { userData } = useAppSelector(state => state.user);
  const {
    genZMode,
    selectedLanguage,
    selectedDialect,
    selectedTrait,
    selectedGender,
    appLanguage,
  } = preferences;

  // Local state for modal visibility and UI
  const [modalState, setModalState] = useState<PreferencesManagerState>({
    isLanguageModalVisible: false,
    isDialectModalVisible: false,
    isTraitsModalVisible: false,
    isUpdating: false,
    errorField: null,
    hasPreferencesChanged: false,
  });

  /**
   * Update language preference
   * Immediately syncs with API on change
   */
  const updateLanguage = useCallback(
    async (language: string) => {
      try {
        setModalState(prev => ({
          ...prev,
          errorField: null,
        }));

        // Clear dialect when switching languages to force user to select new one
        // This applies when switching between different languages (ar ↔ arbz ↔ en)
        const shouldClearDialect =
          language === 'en' || selectedLanguage !== language;

        dispatch(
          setPreferences({
            selectedLanguage: language,
            selectedDialect: shouldClearDialect ? null : selectedDialect,
          }),
        );

        // Set flag BEFORE API call so modal close handler can access it immediately
        setModalState(prev => ({ ...prev, hasPreferencesChanged: true }));

        // Sync with API immediately
        await syncPreferencesWithAPI({
          language,
          dialect: language === 'en' ? '' : selectedDialect || '',
        });
      } catch (error) {
        console.error('Error updating language:', error);
        setModalState(prev => ({ ...prev, errorField: 'language' }));
        showCustomToast('error', 'Failed to update language');
      }
    },
    [dispatch, selectedLanguage, selectedDialect],
  );

  /**
   * Update dialect preference
   * Immediately syncs with API on change
   */
  const updateDialect = useCallback(
    async (dialect: string) => {
      try {
        setModalState(prev => ({
          ...prev,
          errorField: null,
        }));

        dispatch(setPreferences({ selectedDialect: dialect }));

        // Set flag BEFORE API call so modal close handler can access it immediately
        setModalState(prev => ({ ...prev, hasPreferencesChanged: true }));

        // Sync with API immediately
        await syncPreferencesWithAPI({
          dialect,
          language: selectedLanguage || '',
        });
      } catch (error) {
        console.error('Error updating dialect:', error);
        setModalState(prev => ({ ...prev, errorField: 'dialect' }));
        showCustomToast('error', 'Failed to update dialect');
      }
    },
    [dispatch, selectedLanguage],
  );

  /**
   * Update trait (personality) preference
   * Immediately syncs with API on change
   */
  const updateTrait = useCallback(
    async (trait: PersonalityTrait) => {
      try {
        setModalState(prev => ({
          ...prev,
          errorField: null,
        }));

        dispatch(setPreferences({ selectedTrait: trait }));

        // Set flag BEFORE API call so modal close handler can access it immediately
        setModalState(prev => ({ ...prev, hasPreferencesChanged: true }));

        // Sync with API immediately
        await syncPreferencesWithAPI({
          rizzType: trait.value,
        });
      } catch (error) {
        console.error('Error updating trait:', error);
        setModalState(prev => ({ ...prev, errorField: 'trait' }));
        showCustomToast('error', 'Failed to update trait');
      }
    },
    [dispatch],
  );

  /**
   * Update gender preference
   * Immediately syncs with API on change
   */
  const updateGender = useCallback(
    async (gender: 'MALE' | 'FEMALE') => {
      try {
        setModalState(prev => ({ ...prev, errorField: null }));

        dispatch(setPreferences({ selectedGender: gender }));

        // Set flag BEFORE API call so modal close handler can access it immediately
        setModalState(prev => ({ ...prev, hasPreferencesChanged: true }));

        // Sync with API immediately
        await syncPreferencesWithAPI({
          gender,
        });
      } catch (error) {
        console.error('Error updating gender:', error);
        showCustomToast('error', 'Failed to update gender');
      }
    },
    [dispatch],
  );

  /**
   * Update GenZ mode preference
   * Immediately syncs with API on change
   */
  const updateGenZMode = useCallback(
    async (newGenZMode: boolean) => {
      try {
        setModalState(prev => ({ ...prev, errorField: null }));

        dispatch(setPreferences({ genZMode: newGenZMode }));

        // Set flag BEFORE API call so modal close handler can access it immediately
        setModalState(prev => ({ ...prev, hasPreferencesChanged: true }));

        // Sync with API immediately
        await syncPreferencesWithAPI({
          isGenz: newGenZMode,
        });
      } catch (error) {
        console.error('Error updating GenZ mode:', error);
        showCustomToast('error', 'Failed to update GenZ mode');
      }
    },
    [dispatch],
  );

  /**
   * Sync preferences with API
   */
  const syncPreferencesWithAPI = useCallback(
    async (payload: UpdateUserPreferencesApiPayload) => {
      if (!userData?.deviceId) {
        console.warn('User data not available for preference sync');
        return;
      }

      try {
        setModalState(prev => ({ ...prev, isUpdating: true }));

        const response = await patchData(ENDPOINTS.updatePreferences, payload, {
          'x-device-id': userData.deviceId,
        });

        if (response) {
          console.log('Preferences synced with API successfully');
        }
      } catch (error) {
        console.error('Error syncing preferences with API:', error);
        throw error;
      } finally {
        setModalState(prev => ({ ...prev, isUpdating: false }));
      }
    },
    [userData],
  );

  /**
   * Validate preferences before API call
   */
  const validatePreferences = useCallback(() => {
    const errors = [];

    if (!selectedTrait?.value) {
      errors.push('trait');
    }

    if (!selectedLanguage) {
      errors.push('language');
    }

    if (selectedLanguage !== 'en' && !selectedDialect) {
      errors.push('dialect');
    }

    return errors;
  }, [selectedLanguage, selectedDialect, selectedTrait]);

  /**
   * Open/Close modals
   */
  const openLanguageModal = useCallback(() => {
    setModalState(prev => ({ ...prev, isLanguageModalVisible: true }));
  }, []);

  const closeLanguageModal = useCallback(() => {
    setModalState(prev => ({ ...prev, isLanguageModalVisible: false }));
  }, []);

  const openDialectModal = useCallback(() => {
    setModalState(prev => ({ ...prev, isDialectModalVisible: true }));
  }, []);

  const closeDialectModal = useCallback(() => {
    setModalState(prev => ({ ...prev, isDialectModalVisible: false }));
  }, []);

  const openTraitsModal = useCallback(() => {
    setModalState(prev => ({ ...prev, isTraitsModalVisible: true }));
  }, []);

  const closeTraitsModal = useCallback(() => {
    setModalState(prev => ({ ...prev, isTraitsModalVisible: false }));
  }, []);

  /**
   * Reset the hasPreferencesChanged flag
   * Call this after modal closes to reset the flag
   */
  const resetPreferencesChanged = useCallback(() => {
    setModalState(prev => ({ ...prev, hasPreferencesChanged: false }));
  }, []);

  /**
   * Sync i18n language when appLanguage changes
   */
  useEffect(() => {
    if (i18n.language !== appLanguage) {
      i18n.changeLanguage(appLanguage);
    }
  }, [appLanguage]);

  /**
   * Reset preferences changed flag after a delay
   * NOTE: Disabled automatic reset to prevent race condition with modal close
   * Flag is now only reset explicitly via resetPreferencesChanged()
   */
  // useEffect(() => {
  //   if (modalState.hasPreferencesChanged) {
  //     const timer = setTimeout(() => {
  //       setModalState(prev => ({ ...prev, hasPreferencesChanged: false }));
  //     }, 2000);

  //     return () => clearTimeout(timer);
  //   }
  // }, [modalState.hasPreferencesChanged]);

  return {
    // Current preferences state
    preferences: {
      genZMode,
      selectedLanguage,
      selectedDialect,
      selectedTrait,
      selectedGender,
      appLanguage,
    },

    // Modal state
    modals: {
      isLanguageModalVisible: modalState.isLanguageModalVisible,
      isDialectModalVisible: modalState.isDialectModalVisible,
      isTraitsModalVisible: modalState.isTraitsModalVisible,
    },

    // Modal actions
    openLanguageModal,
    closeLanguageModal,
    openDialectModal,
    closeDialectModal,
    openTraitsModal,
    closeTraitsModal,

    // Update actions
    updateLanguage,
    updateDialect,
    updateTrait,
    updateGender,
    updateGenZMode,

    // Utility functions
    validatePreferences,
    syncPreferencesWithAPI,
    resetPreferencesChanged,

    // Status flags
    isUpdating: modalState.isUpdating,
    errorField: modalState.errorField,
    hasPreferencesChanged: modalState.hasPreferencesChanged,
  };
};
