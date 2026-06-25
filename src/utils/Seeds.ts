import IMAGES from '../assets/Images';
import {
  ArabicDialect,
  LanguageOption,
  PersonalityTrait,
} from '../typings/type';
import { isTablet } from './Metrics';

// Language Options Data
export const languageOptions: LanguageOption[] = [
  {
    id: '1',
    label: 'LanguageModal.English',
    subtitle: 'LanguageModal.EnglishOnly',
    value: 'en',
  },
  {
    id: '2',
    label: 'LanguageModal.Arabic',
    subtitle: 'LanguageModal.ArabicScript',
    value: 'ar',
  },
  {
    id: '3',
    label: 'LanguageModal.Arabizi',
    subtitle: 'LanguageModal.ArabiziLatin',
    value: 'arbz',
  },
];

// Personality Trait data
export const personalityTraits: PersonalityTrait[] = [
  // Male Traits
  {
    id: '1',
    label: 'PersonalityTrait.Conservative',
    subtitle: 'PersonalityTrait.RespectfulAndSincere',
    value: 'CONSERVATIVE',
    gender: 'MALE' as const,
    image: IMAGES.Conservative,
  },
  {
    id: '2',
    label: 'PersonalityTrait.Playful',
    subtitle: 'PersonalityTrait.TeasingAndCheeky',
    value: 'PLAYFUL',
    gender: 'MALE' as const,
    image: IMAGES.Playfull,
  },
  {
    id: '3',
    label: 'PersonalityTrait.Confident',
    subtitle: 'PersonalityTrait.StraightforwardAndDirect',
    value: 'CONFIDENT',
    gender: 'MALE' as const,
    image: IMAGES.confident,
  },
  {
    id: '4',
    label: 'PersonalityTrait.Flirty',
    subtitle: 'PersonalityTrait.SeductiveAndPlayful',
    value: 'FLIRTY',
    gender: 'MALE' as const,
    image: IMAGES.flirtyimg,
  },
  // Female Traits
  {
    id: '5',
    label: 'PersonalityTrait.Modest',
    subtitle: 'PersonalityTrait.RespectfulAndSincere',
    value: 'MODEST',
    gender: 'FEMALE' as const,
    image: IMAGES.ModestImage,
  },
  {
    id: '6',
    label: 'PersonalityTrait.FemalePlayful',
    subtitle: 'PersonalityTrait.RespectfulAndSincere',
    value: 'PLAYFUL',
    gender: 'FEMALE' as const,
    image: IMAGES.PlayFullImage,
  },
  {
    id: '7',
    label: 'PersonalityTrait.Sassy',
    subtitle: 'PersonalityTrait.Straightforward',
    value: 'SASSY',
    gender: 'FEMALE' as const,
    image: IMAGES.SassyImage,
  },
  {
    id: '8',
    label: 'PersonalityTrait.FemaleFlirty',
    subtitle: 'PersonalityTrait.SeductiveAndPlayful',
    value: 'FLIRTY',
    gender: 'FEMALE' as const,
    image: IMAGES.FemaleFlirty,
  },
];

// ArabicDialect data
export const arabicDialects: ArabicDialect[] = [
  {
    id: '1',
    label: 'arabicDialects.lebanese',
    subtitle: 'arabicDialects.lebaneseSubtitle',
    value: 'LEBANESE',
  },
  {
    id: '2',
    label: 'arabicDialects.palestinian',
    subtitle: 'arabicDialects.palestinianSubtitle',
    value: 'PALESTINIAN',
  },

  {
    id: '3',
    label: 'arabicDialects.egyptian',
    subtitle: 'arabicDialects.egyptianSubtitle',
    value: 'EGYPTIAN',
  },
  {
    id: '4',
    label: 'arabicDialects.moroccan',
    subtitle: 'arabicDialects.moroccanSubtitle',
    value: 'MOROCCAN',
  },
  {
    id: '5',
    label: 'arabicDialects.algerian',
    subtitle: 'arabicDialects.algerianSubtitle',
    value: 'ALGERIAN',
  },
  {
    id: '6',
    label: 'arabicDialects.syrian',
    subtitle: 'arabicDialects.syrianSubtitle',
    value: 'SYRIAN',
  },
  {
    id: '7',
    label: 'arabicDialects.iraqi',
    subtitle: 'arabicDialects.iraqiSubtitle',
    value: 'IRAQI',
  },
  {
    id: '8',
    label: 'arabicDialects.jordanian',
    subtitle: 'arabicDialects.jordanianSubtitle',
    value: 'JORDANIAN',
  },

  {
    id: '9',
    label: 'arabicDialects.sudanese',
    subtitle: 'arabicDialects.sudaneseSubtitle',
    value: 'SUDANESE',
  },

  {
    id: '10',
    label: 'arabicDialects.yemeni',
    subtitle: 'arabicDialects.yemeniSubtitle',
    value: 'YEMENI',
  },
  {
    id: '11',
    label: 'arabicDialects.tunisian',
    subtitle: 'arabicDialects.tunisianSubtitle',
    value: 'TUNISIAN',
  },
  {
    id: '12',
    label: 'arabicDialects.saudi',
    subtitle: 'arabicDialects.saudiSubtitle',
    value: 'SAUDI',
  },
  {
    id: '13',
    label: 'arabicDialects.emirati',
    subtitle: 'arabicDialects.emiratiSubtitle',
    value: 'EMIRATI',
  },
  {
    id: '14',
    label: 'arabicDialects.kuwaiti',
    subtitle: 'arabicDialects.kuwaitiSubtitle',
    value: 'KUWAITI',
  },
  {
    id: '15',
    label: 'arabicDialects.qatari',
    subtitle: 'arabicDialects.qatariSubtitle',
    value: 'QATARI',
  },
  {
    id: '16',
    label: 'arabicDialects.bahraini',
    subtitle: 'arabicDialects.bahrainiSubtitle',
    value: 'BAHRAINI',
  },
  {
    id: '17',
    label: 'arabicDialects.omani',
    subtitle: 'arabicDialects.omaniSubtitle',
    value: 'OMANI',
  },
  {
    id: '18',
    label: 'arabicDialects.libyan',
    subtitle: 'arabicDialects.libyanSubtitle',
    value: 'LIBYAN',
  },
];

// Male Card Data
export const maleCardsData = [
  {
    id: '1',
    label: 'PersonalityTrait.Conservative',
    subtitle: 'HomeScreen.RespectfulAndSincere',
    value: 'CONSERVATIVE',
    gender: 'MALE' as const,
    image: isTablet ? IMAGES.TabImageOne : IMAGES.Conservative,
  },
  {
    id: '2',
    label: 'PersonalityTrait.Playful',
    subtitle: 'HomeScreen.TeasingCheeky',
    value: 'PLAYFUL',
    gender: 'MALE' as const,
    image: isTablet ? IMAGES.TabImageTwo : IMAGES.Playfull,
  },
  {
    id: '3',
    label: 'PersonalityTrait.Confident',
    subtitle: 'HomeScreen.Straightforward',
    value: 'CONFIDENT',
    gender: 'MALE' as const,
    image: isTablet ? IMAGES.TabImageThree : IMAGES.confident,
  },
  {
    id: '4',
    label: 'PersonalityTrait.Flirty',
    subtitle: 'HomeScreen.SeductivePlayful',
    value: 'FLIRTY',
    gender: 'MALE' as const,
    image: isTablet ? IMAGES.TabImageFour : IMAGES.flirty,
  },
];

// Female Card Data

export const femaleCardsData = [
  {
    id: '5',
    label: 'PersonalityTrait.Modest',
    subtitle: 'PersonalityTrait.RespectfulAndSincere',
    value: 'MODEST',
    gender: 'FEMALE' as const,
    image: IMAGES.ModestImage,
  },
  {
    id: '6',
    label: 'PersonalityTrait.FemalePlayful',
    subtitle: 'PersonalityTrait.RespectfulAndSincere',
    value: 'PLAYFUL',
    gender: 'FEMALE' as const,
    image: IMAGES.PlayFullImage,
  },
  {
    id: '7',
    label: 'PersonalityTrait.Sassy',
    subtitle: 'PersonalityTrait.Straightforward',
    value: 'SASSY',
    gender: 'FEMALE' as const,
    image: IMAGES.SassyImage,
  },
  {
    id: '8',
    label: 'PersonalityTrait.FemaleFlirty',
    subtitle: 'PersonalityTrait.SeductiveAndPlayful',
    value: 'FLIRTY',
    gender: 'FEMALE' as const,
    image: IMAGES.FemaleFlirty,
  },
];
