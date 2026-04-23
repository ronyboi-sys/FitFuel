import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, SafeAreaView,
  TextInput, TouchableOpacity, KeyboardAvoidingView, Platform,
} from 'react-native';
import colors from '../theme/colors';
import { loadUserProfile } from '../utils/storage';
import { calculateBMI, getBMICategory, getBMIProgress } from '../utils/calculations';

const BMI_RANGES = [
  { label: 'Underweight', range: '< 18.5', color: colors.underweight, key: 'underweight', emoji: '⚠️' },
  { label: 'Normal', range: '18.5 – 24.9', color: colors.normal, key: 'normal', emoji: '✅' },
  { label: 'Overweight', range: '25 – 29.9', color: colors.overweight, key: 'overweight', emoji: '⚠️' },
  { label: 'Obese', range: '≥ 30', color: colors.obese, key: 'obese', emoji: '❌' },
];

const BMIScreen = () => {
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [bmi, setBmi] = useState(null);
  const [category, setCategory] = useState(null);

  useEffect(() => {
    // Pre-fill from user profile
    loadUserProfile().then((profile) => {
      if (profile) {
        if (profile.weight) setWeight(String(profile.weight));
        if (profile.height) setHeight(String(profile.height));
      }
    });
  }, []);

  // Auto-calculate when inputs are valid
  useEffect(() => {
    const w = parseFloat(weight);
    const h = parseFloat(height);
    if (w > 0 && h > 0 && !isNaN(w) && !isNaN(h)) {
      const result = calculateBMI(w, h);
      setBmi(result);
      setCategory(getBMICategory(result));
    } else {
      setBmi(null);
      setCategory(null);
    }
  }, [weight, height]);

  const progress = bmi ? getBMIProgress(bmi) : 0;

  const getIdealWeightRange = () => {
    const h = parseFloat(height);
    if (!h || isNaN(h)) return null;
    const hM = h / 100;
    const minWeight = (18.5 * hM * hM).toFixed(1);
    const maxWeight = (24.9 * hM * hM).toFixed(1);
    return { min: minWeight, max: maxWeight };
  };

  const idealRange = getIdealWeightRange();

  const getTips = () => {
    if (!category) return [];
    switch (category.key) {
      case 'underweight':
        return [
          'Increase calorie intake with nutrient-dense foods.',
          'Focus on lean protein to build muscle mass.',
          'Consider strength training to gain healthy weight.',
          'Consult a nutritionist for a personalized plan.',
        ];
      case 'normal':
        return [
          'Great job maintaining a healthy BMI!',
          'Continue balanced eating and regular exercise.',
          'Focus on body composition — muscle vs fat.',
          'Stay consistent with your fitness routine.',
        ];
      case 'overweight':
        return [
          'Aim for a moderate calorie deficit (300–500 kcal/day).',
          'Prioritize whole foods and limit processed foods.',
          'Cardio + strength training is the best combo.',
          'Small sustainable changes outperform crash diets.',
        ];
      case 'obese':
        return [
          'Consult a healthcare provider for guidance.',
          'Start with gentle exercise like walking.',
          'Track your meals to understand calorie intake.',
          'Aim for slow, steady weight loss (0.5 kg/week).',
        ];
      default:
        return [];
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Input Card */}
          <View style={styles.inputCard}>
            <Text style={styles.inputCardTitle}>Enter Your Measurements</Text>
            <View style={styles.inputsRow}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Weight</Text>
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. 75"
                    placeholderTextColor={colors.textMuted}
                    value={weight}
                    onChangeText={setWeight}
                    keyboardType="decimal-pad"
                  />
                  <Text style={styles.inputUnit}>kg</Text>
                </View>
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Height</Text>
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. 175"
                    placeholderTextColor={colors.textMuted}
                    value={height}
                    onChangeText={setHeight}
                    keyboardType="decimal-pad"
                  />
                  <Text style={styles.inputUnit}>cm</Text>
                </View>
              </View>
            </View>
          </View>

          {/* BMI Result */}
          {bmi !== null && category ? (
            <>
              {/* Result Card */}
              <View style={[styles.resultCard, { borderColor: category.color + '60' }]}>
                <Text style={styles.resultLabel}>Your BMI</Text>
                <Text style={[styles.resultValue, { color: category.color }]}>
                  {bmi.toFixed(1)}
                </Text>
                <View style={[styles.categoryBadge, { backgroundColor: category.color + '20', borderColor: category.color }]}>
                  <Text style={[styles.categoryText, { color: category.color }]}>
                    {getBMICategoryEmoji(category.key)} {category.label}
                  </Text>
                </View>

                {/* BMI Scale Bar */}
                <View style={styles.scaleContainer}>
                  <View style={styles.scaleBar}>
                    <View style={[styles.scaleSection, { flex: 1, backgroundColor: colors.underweight }]} />
                    <View style={[styles.scaleSection, { flex: 1.3, backgroundColor: colors.normal }]} />
                    <View style={[styles.scaleSection, { flex: 1, backgroundColor: colors.overweight }]} />
                    <View style={[styles.scaleSection, { flex: 1, backgroundColor: colors.obese }]} />
                    {/* Indicator */}
                    <View style={[styles.scaleIndicator, { left: `${progress * 100}%` }]} />
                  </View>
                  <View style={styles.scaleLabels}>
                    <Text style={[styles.scaleLabel, { color: colors.underweight }]}>Under</Text>
                    <Text style={[styles.scaleLabel, { color: colors.normal }]}>Normal</Text>
                    <Text style={[styles.scaleLabel, { color: colors.overweight }]}>Over</Text>
                    <Text style={[styles.scaleLabel, { color: colors.obese }]}>Obese</Text>
                  </View>
                </View>

                {/* Ideal Weight */}
                {idealRange && (
                  <View style={styles.idealRow}>
                    <Text style={styles.idealLabel}>Ideal weight range for your height:</Text>
                    <Text style={[styles.idealValue, { color: colors.normal }]}>
                      {idealRange.min} – {idealRange.max} kg
                    </Text>
                  </View>
                )}
              </View>

              {/* Tips */}
              <View style={styles.tipsCard}>
                <Text style={styles.tipsTitle}>💡 Recommendations</Text>
                {getTips().map((tip, i) => (
                  <View key={i} style={styles.tipRow}>
                    <Text style={styles.tipBullet}>•</Text>
                    <Text style={styles.tipText}>{tip}</Text>
                  </View>
                ))}
              </View>
            </>
          ) : (
            <View style={styles.placeholder}>
              <Text style={styles.placeholderEmoji}>⚖️</Text>
              <Text style={styles.placeholderText}>
                Enter your weight and height above to calculate your BMI.
              </Text>
            </View>
          )}

          {/* BMI Reference Table */}
          <Text style={styles.sectionTitle}>BMI Reference</Text>
          <View style={styles.referenceCard}>
            {BMI_RANGES.map((r) => (
              <View
                key={r.key}
                style={[
                  styles.referenceRow,
                  category?.key === r.key && { backgroundColor: r.color + '15', borderRadius: 10 },
                ]}
              >
                <View style={[styles.referenceDot, { backgroundColor: r.color }]} />
                <Text style={styles.referenceLabel}>{r.emoji} {r.label}</Text>
                <Text style={[styles.referenceRange, { color: r.color }]}>{r.range}</Text>
              </View>
            ))}
          </View>

          {/* Disclaimer */}
          <Text style={styles.disclaimer}>
            ⚠️ BMI is a general indicator and may not account for muscle mass, bone density, or body composition. Consult a healthcare provider for personalized advice.
          </Text>

          <View style={{ height: 20 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const getBMICategoryEmoji = (key) => {
  switch (key) {
    case 'underweight': return '⚠️';
    case 'normal': return '✅';
    case 'overweight': return '⚠️';
    case 'obese': return '❌';
    default: return '';
  }
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 30 },

  inputCard: {
    backgroundColor: colors.card, borderRadius: 16, padding: 16,
    marginBottom: 16, borderWidth: 1, borderColor: colors.border,
  },
  inputCardTitle: { fontSize: 15, fontWeight: '700', color: colors.text, marginBottom: 14 },
  inputsRow: { flexDirection: 'row', gap: 12 },
  inputGroup: { flex: 1 },
  inputLabel: { fontSize: 12, color: colors.textSecondary, fontWeight: '600', marginBottom: 6 },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.cardAlt, borderRadius: 12,
    borderWidth: 1, borderColor: colors.border, overflow: 'hidden',
  },
  input: {
    flex: 1, paddingHorizontal: 12, paddingVertical: 12,
    fontSize: 16, color: colors.text, fontWeight: '600',
  },
  inputUnit: {
    paddingHorizontal: 10, fontSize: 13, color: colors.textSecondary, fontWeight: '600',
  },

  resultCard: {
    backgroundColor: colors.card, borderRadius: 16, padding: 20,
    marginBottom: 16, borderWidth: 2, alignItems: 'center',
  },
  resultLabel: { fontSize: 14, color: colors.textSecondary, marginBottom: 6 },
  resultValue: { fontSize: 56, fontWeight: 'bold', lineHeight: 60, marginBottom: 12 },
  categoryBadge: {
    borderRadius: 20, paddingHorizontal: 16, paddingVertical: 6,
    marginBottom: 16, borderWidth: 1,
  },
  categoryText: { fontSize: 15, fontWeight: '700' },

  scaleContainer: { width: '100%', marginBottom: 16 },
  scaleBar: {
    flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'visible',
    marginBottom: 4, position: 'relative',
  },
  scaleSection: { height: '100%' },
  scaleIndicator: {
    position: 'absolute',
    top: -4,
    width: 4,
    height: 20,
    backgroundColor: colors.text,
    borderRadius: 2,
    marginLeft: -2,
  },
  scaleLabels: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 2 },
  scaleLabel: { fontSize: 10, fontWeight: '600' },

  idealRow: {
    backgroundColor: colors.cardAlt, borderRadius: 10, padding: 12,
    width: '100%', alignItems: 'center',
  },
  idealLabel: { fontSize: 12, color: colors.textSecondary, marginBottom: 4 },
  idealValue: { fontSize: 15, fontWeight: '700' },

  tipsCard: {
    backgroundColor: colors.card, borderRadius: 14, padding: 16,
    marginBottom: 16, borderWidth: 1, borderColor: colors.border,
  },
  tipsTitle: { fontSize: 15, fontWeight: '700', color: colors.text, marginBottom: 10 },
  tipRow: { flexDirection: 'row', gap: 8, marginBottom: 6 },
  tipBullet: { color: colors.accent, fontWeight: 'bold', fontSize: 14 },
  tipText: { flex: 1, fontSize: 13, color: colors.textSecondary, lineHeight: 20 },

  placeholder: {
    backgroundColor: colors.card, borderRadius: 16, padding: 30,
    alignItems: 'center', marginBottom: 20, borderWidth: 1, borderColor: colors.border,
  },
  placeholderEmoji: { fontSize: 52, marginBottom: 14 },
  placeholderText: {
    fontSize: 14, color: colors.textSecondary, textAlign: 'center', lineHeight: 22,
  },

  sectionTitle: { fontSize: 17, fontWeight: 'bold', color: colors.text, marginBottom: 10 },

  referenceCard: {
    backgroundColor: colors.card, borderRadius: 14, padding: 14,
    marginBottom: 16, borderWidth: 1, borderColor: colors.border,
  },
  referenceRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 10,
    paddingHorizontal: 6, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  referenceDot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
  referenceLabel: { flex: 1, fontSize: 14, color: colors.text, fontWeight: '500' },
  referenceRange: { fontSize: 13, fontWeight: '700' },

  disclaimer: {
    fontSize: 12, color: colors.textMuted, lineHeight: 18,
    textAlign: 'center', paddingHorizontal: 10,
  },
});

export default BMIScreen;
