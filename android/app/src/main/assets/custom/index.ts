const FONTS = {
  bold: 'NeueMontreal-Bold',
  boldItalic: 'NeueMontreal-BoldItalic',
  italic: 'NeueMontreal-Italic',
  light: 'NeueMontreal-Light',
  lightItalic: 'NeueMontreal-LightItalic',
  medium: 'NeueMontreal-Medium',
  mudiumItalic: 'NeueMontreal-MediumItalic',
  regular: 'NeueMontreal-Regular',
  syncopateBold: 'Syncopate-Bold',
  syncopateRegular: 'Syncopate-Regular',
  interBold: 'Inter-Bold',
  interBoldItalic: 'Inter-BoldItalic',
  interExtraBoldItalic: 'Inter-ExtraBoldItalic',
  interExtraLight: 'Inter-ExtraLight',
  interItalic: 'Inter-Italic',
  interLightItalic: 'Inter-LightItalic',
  interMedium: 'Inter-Medium',
  interMediumItalic: 'Inter-MediumItalic',
  interRegular: 'Inter-Regular',
  interSemiBoldItalic: 'Inter-SemiBoldItalic',
  interThin: 'Inter-Thin',
  interThinItalic: 'Inter-ThinItalic',
  CedarvilleCursive: 'Cedarville Cursive',
};

export default FONTS;

export type FontFamilyType = keyof typeof FONTS;
