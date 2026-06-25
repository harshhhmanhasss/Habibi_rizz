import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, Easing } from 'react-native';
import IMAGES from '../assets/Images';

const CustomLoader = () => {
  const images = [IMAGES.FireIcon, IMAGES.PurpleLove, IMAGES.RoseIcon];
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(anim, {
        toValue: 1,
        duration: 4000, // slower & smoother
        easing: Easing.linear, // continuous motion
        useNativeDriver: true,
      }),
    ).start();
  }, []);

  const radiusX = 35;
  const radiusY = 30;

  // Positions for 3 points (front, back-right, back-left)
  const positions = [
    { x: 0, y: -radiusY }, // top/front
    { x: radiusX, y: radiusY }, // bottom-right
    { x: -radiusX, y: radiusY }, // bottom-left
  ];

  const slotStyles = [
    { scale: 1, opacity: 1, zIndex: 3 },
    { scale: 0.6, opacity: 0.6, zIndex: 1 },
    { scale: 0.8, opacity: 0.8, zIndex: 2 },
  ];

  return (
    <View style={styles.container}>
      {images.map((img, i) => {
        const len = images.length;
        // each image offset so they spread evenly on the orbit
        const progress = Animated.modulo(Animated.add(anim, i / len), 1);

        // anti-clockwise direction (reversed X movement)
        const translateX = progress.interpolate({
          inputRange: [0, 0.33, 0.66, 1],
          outputRange: [
            positions[0].x,
            positions[2].x,
            positions[1].x,
            positions[0].x,
          ],
        });

        const translateY = progress.interpolate({
          inputRange: [0, 0.33, 0.66, 1],
          outputRange: [
            positions[0].y,
            positions[2].y,
            positions[1].y,
            positions[0].y,
          ],
        });

        const scale = progress.interpolate({
          inputRange: [0, 0.33, 0.66, 1],
          outputRange: [
            slotStyles[0].scale,
            slotStyles[2].scale,
            slotStyles[1].scale,
            slotStyles[0].scale,
          ],
        });

        const opacity = progress.interpolate({
          inputRange: [0, 0.33, 0.66, 1],
          outputRange: [
            slotStyles[0].opacity,
            slotStyles[2].opacity,
            slotStyles[1].opacity,
            slotStyles[0].opacity,
          ],
        });

        return (
          <Animated.Image
            key={i}
            source={img}
            style={{
              position: 'absolute',
              width: 60,
              height: 60,
              opacity,
              transform: [{ translateX }, { translateY }, { scale }],
            }}
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default CustomLoader;
