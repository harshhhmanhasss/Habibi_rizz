export type LanguageOption = {
  id: string;
  label: string;
  subtitle: string;
  value: string;
};

export type PersonalityTrait = {
  id: string;
  label: string;
  subtitle: string;
  value: string;
  gender?: 'MALE' | 'FEMALE';
  image?: string;
};

export type ArabicDialect = {
  id: string;
  label: string;
  subtitle: string;
  value: string;
};

export interface RBSheetRef {
  open: () => void;
  close: () => void;
}
