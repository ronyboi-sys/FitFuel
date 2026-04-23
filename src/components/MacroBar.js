import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import colors from '../theme/colors';

/**
 * MacroBar — shows protein / carbs / fat as a segmented bar
 *
 * Props:
 *   protein    grams
 *   carbs      grams
 *   fat        grams
 *   targets    { protein, carbs, fat } in grams (optional, for percentage display)
 *   showLabels boolean (default true)
 */
const MacroBar = ({ protein = 0, carbs = 0, fat = 0, targets, showLabels = true }) => {
  const totalCals =
    protein * 4 + carbs * 4 + fat * 9;

  const proteinCals = protein * 4;
  const carbsCals = carbs * 4;
  const fatCals = fat * 9;

  const pPct = totalCals > 0 ? (proteinCals / totalCals) * 100 : 33.3;
  const cPct = totalCals > 0 ? (carbsCals / totalCals) * 100 : 33.3;
  const fPct = totalCals > 0 ? (fatCals / totalCals) * 100 : 33.4;

  return (
    <View style={styles.container}>
      {/* Segmented Bar */}
      <View style={styles.bar}>
        <View
          style={[
            styles.segment,
            { flex: pPct, backgroundColor: colors.protein, borderTopLeftRadius: 4, borderBottomLeftRadius: 4 },
          ]}
        />
        <View
          style={[styles.segment, { flex: cPct, backgroundColor: colors.carbs }]}
        />
        <View
          style={[
            styles.segment,
            { flex: fPct, backgroundColor: colors.fat, borderTopRightRadius: 4, borderBottomRightRadius: 4 },
          ]}
        />
      </View>

      {/* Labels */}
      {showLabels && (
        <View style={styles.labels}>
          <MacroLabel
            color={colors.protein}
            label="Protein"
            value={protein}
            target={targets?.protein}
          />
          <MacroLabel
            color={colors.carbs}
            label="Carbs"
            value={carbs}
            target={targets?.carbs}
          />
          <MacroLabel
            color={colors.fat}
            label="Fat"
            value={fat}
            target={targets?.fat}
          />
        </View>
      )}
    </View>
  );
};

const MacroLabel = ({ color, label, value, target }) => (
  <View style={styles.macroItem}>
    <View style={[styles.dot, { backgroundColor: color }]} />
    <Text style={styles.macroLabel}>{label}</Text>
    <Text style={styles.macroValue}>
      {Math.round(value)}g
      {target ? <Text style={styles.macroTarget}> / {target}g</Text> : null}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  bar: {
    flexDirection: 'row',
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
    backgroundColor: colors.border,
    marginBottom: 10,
  },
  segment: {
    height: '100%',
    minWidth: 2,
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  macroItem: {
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 2,
  },
  macroLabel: {
    fontSize: 10,
    color: colors.textSecondary,
  },
  macroValue: {
    fontSize: 12,
    color: colors.text,
    fontWeight: '600',
  },
  macroTarget: {
    fontSize: 10,
    color: colors.textMuted,
    fontWeight: '400',
  },
});

export default MacroBar;
