import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import colors from '../theme/colors';

/**
 * ProgressRing — an animated circular progress indicator
 *
 * Props:
 *   progress   0–1 float
 *   size       diameter in px (default 80)
 *   strokeWidth  ring thickness (default 8)
 *   color      ring color (default accent)
 *   label      big text in center (e.g. "75%")
 *   subLabel   small text below label
 *   bgColor    track color (default border)
 */
const ProgressRing = ({
  progress = 0,
  size = 80,
  strokeWidth = 8,
  color = colors.accent,
  label,
  subLabel,
  bgColor = colors.border,
}) => {
  const clampedProgress = Math.min(Math.max(progress, 0), 1);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - clampedProgress);
  const center = size / 2;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} style={styles.svg}>
        <G rotation="-90" origin={`${center}, ${center}`}>
          {/* Background track */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={bgColor}
            strokeWidth={strokeWidth}
            fill="none"
          />
          {/* Progress arc */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </G>
      </Svg>
      {/* Center content */}
      <View style={styles.centerContent}>
        {label !== undefined && (
          <Text style={[styles.label, { fontSize: size * 0.2 }]}>{label}</Text>
        )}
        {subLabel !== undefined && (
          <Text style={[styles.subLabel, { fontSize: size * 0.12 }]}>{subLabel}</Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  svg: {
    position: 'absolute',
  },
  centerContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    color: colors.text,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subLabel: {
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 1,
  },
});

export default ProgressRing;
