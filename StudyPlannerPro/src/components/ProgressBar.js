// ─────────────────────────────────────────────────────────────
// ProgressBar.js
// An animated horizontal progress bar that fills from 0 → percent.
// percent  : 0-100
// color    : fill colour (defaults to theme primary)
// showLabel: whether to show "65%" text on the right
// ─────────────────────────────────────────────────────────────

import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

const ProgressBar = ({ percent = 0, color, showLabel = true, height = 8 }) => {
  const theme = useTheme();
  const fillColor = color || theme.colors.primary;

  // Animated value drives the bar width (0 → 1)
  const animWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animWidth, {
      toValue: Math.min(percent / 100, 1),
      duration: 600,
      useNativeDriver: false, // width is not supported by native driver
    }).start();
  }, [percent]);

  return (
    <View style={styles.wrapper}>
      {/* Track */}
      <View
        style={[
          styles.track,
          { height, backgroundColor: fillColor + '25', borderRadius: height / 2 },
        ]}
      >
        {/* Animated fill */}
        <Animated.View
          style={[
            styles.fill,
            {
              height,
              borderRadius: height / 2,
              backgroundColor: fillColor,
              width: animWidth.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%'],
              }),
            },
          ]}
        />
      </View>
      {/* Optional percentage label */}
      {showLabel && (
        <Text style={[styles.label, { color: fillColor }]}>{percent}%</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  track: {
    flex: 1,
    overflow: 'hidden',
  },
  fill: {
    position: 'absolute',
    left: 0,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    width: 36,
    textAlign: 'right',
  },
});

export default ProgressBar;
