import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import { useAppSelector } from '../redux/store';
import i18n from './i18n';

interface LanguageContextType {
  currentLanguage: string;
  changeLanguage: (language: string) => Promise<void>;
  isLoading: boolean;
  availableLanguages: Language[];
}

interface Language {
  code: string;
  name: string;
  nativeName: string;
  value: string;
}

const availableLanguages: Language[] = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    value: 'english',
  },
  {
    code: 'ar',
    name: 'Arabic',
    nativeName: 'العربية',
    value: 'عربيزي',
  },
  {
    code: 'arbz',
    name: 'Arabizi',
    nativeName: 'Arabizi',
    value: '3rabizi',
  },
];

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined,
);

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({
  children,
}) => {
  const [currentLanguage, setCurrentLanguage] = useState<string>('en');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const {
    genZMode,
    selectedLanguage,
    selectedDialect,
    selectedTrait,
    selectedGender,
  } = useAppSelector(state => state.preferences);

  useEffect(() => {
    loadSavedLanguage();
  }, []);

  const loadSavedLanguage = async () => {
    try {
      setIsLoading(true);
      const savedLanguage = await AsyncStorage.getItem('user-language');
      if (
        savedLanguage &&
        availableLanguages.some(lang => lang.code === savedLanguage)
      ) {
        setCurrentLanguage(savedLanguage);
        await i18n.changeLanguage(savedLanguage);
      } else {
        // Default to English
        setCurrentLanguage('en');
        await i18n.changeLanguage('en');
      }
    } catch (error) {
      console.error('Error loading saved language:', error);
      setCurrentLanguage('en');
      await i18n.changeLanguage('en');
    } finally {
      setIsLoading(false);
    }
  };

  const changeLanguage = async (language: string) => {
    try {
      if (!availableLanguages.some(lang => lang.code === language)) {
        throw new Error(`Language ${language} is not supported`);
      }

      setCurrentLanguage(language);
      // await i18n.changeLanguage(language);
      // await AsyncStorage.setItem('user-language', language);
    } catch (error) {
      console.error('Error changing language:', error);
      throw error;
    }
  };

  useEffect(() => {
    if (selectedLanguage) {
      const newLang = availableLanguages.find(
        item => item.value === selectedLanguage,
      );
      if (newLang?.code) {
        changeLanguage(newLang.code); // ✅ Pass code, not value
      }
    }
  }, [selectedLanguage]);

  const value: LanguageContextType = {
    currentLanguage,
    changeLanguage,
    isLoading,
    availableLanguages,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export { availableLanguages };
export type { Language };
