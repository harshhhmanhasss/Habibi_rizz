import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View, StyleSheet } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import COLORS from '../utils/Colors';

const ReusableLoader = () => {
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 1000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    ).start();
  }, []);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '-360deg'],
  });

  const size = 35;
  const strokeWidth = 7;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const visibleArcLength = circumference * 0.94;
  const gapLength = circumference - visibleArcLength;

  return (
    <View style={styles.container}>
      <Animated.View style={{ transform: [{ rotate: spin }] }}>
        <Svg width={size} height={size}>
          <Defs>
            {/* Gradient direction reversed */}
            <LinearGradient
              id="fadeGradient"
              x1="80%"
              y1="75%"
              x2="50%"
              y2="0%"
            >
              <Stop offset="0%" stopColor={COLORS.babyPink} stopOpacity="9" />
              <Stop
                offset="40%"
                stopColor={COLORS.babyPink}
                stopOpacity="0.4"
              />
              <Stop
                offset="80%"
                stopColor={COLORS.babyPink}
                stopOpacity="0.2"
              />
            </LinearGradient>
          </Defs>

          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="url(#fadeGradient)"
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={`${visibleArcLength} ${gapLength}`}
            strokeDashoffset={0}
            strokeLinecap="round"
          />
        </Svg>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ReusableLoader;
