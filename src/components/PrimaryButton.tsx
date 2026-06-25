import React, { FC } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import COLORS from '../utils/Colors';
import { horizontalScale, verticalScale, wp } from '../utils/Metrics';
import CustomIcon from './CustomIcon';
import { CustomText } from './CustomText';

type PrimaryButtonProps = {
  title: string;
  onPress: () => void;
  textColor?: string;
  style?: ViewStyle;
  disabled?: boolean;
  textSize?: number;
  isFullWidth?: boolean;
  bgColor?: string[];
  gradientStyle?: ViewStyle;
  textStyle?: TextStyle;
  isLoading?: boolean;
  leftIcon?: {
    Icon: any;
    height?: number;
    width?: number;
  };
  loaderColor?: string;
  gradientStart?: { x: number; y: number };
  gradientEnd?: { x: number; y: number };
  isTranslate?: boolean;
  accessibilityLabel?: string;
  testID?: string;
};

const PrimaryButton: FC<PrimaryButtonProps> = ({
  title,
  onPress,
  disabled = false,
  textColor = COLORS.white,
  style,
  textSize = 15,
  isFullWidth = true,
  bgColor = [COLORS.linearPink, COLORS.pink],
  gradientStyle,
  textStyle,
  isLoading = false,
  leftIcon,
  loaderColor = COLORS.white,
  gradientStart = { x: 0, y: 0 },
  gradientEnd = { x: 0.9, y: 0 },
  isTranslate = true,
  accessibilityLabel,
  testID,
}) => {
  return (
    <LinearGradient
      colors={bgColor}
      style={[
        {
          borderRadius: verticalScale(40),
          opacity: disabled ? 0.5 : 1,
          alignItems: 'center',
        },
        gradientStyle,
      ]}
      start={gradientStart}
      end={gradientEnd}
    >
      <TouchableOpacity
        disabled={disabled || isLoading}
        activeOpacity={0.7}
        style={[isFullWidth && styles.button, style]}
        onPress={onPress}
        accessibilityLabel={accessibilityLabel}
        testID={testID}
      >
        <View style={styles.contentContainer}>
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color={loaderColor} />
            </View>
          ) : (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: horizontalScale(10),
              }}
            >
              {leftIcon && (
                <CustomIcon
                  Icon={leftIcon.Icon}
                  height={leftIcon.height || 16}
                  width={leftIcon.width || 16}
                />
              )}
              <CustomText
                fontFamily="syncopateBold"
                fontSize={textSize}
                color={textColor}
                style={textStyle}
                isTranslate={isTranslate}
              >
                {title}
              </CustomText>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: verticalScale(14),
    paddingHorizontal: horizontalScale(20),
    alignItems: 'center',
    justifyContent: 'center',
    width: wp(90),
    alignSelf: 'center',
  },
  contentContainer: {
    minHeight: verticalScale(24),
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default PrimaryButton;
