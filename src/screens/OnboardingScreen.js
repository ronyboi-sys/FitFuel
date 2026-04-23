import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, SafeAreaView, Alert,
} from 'react-native';
import colors from '../theme/colors';
import { saveUserProfile, setOnboardingDone, saveSettings } from '../utils/storage';
import {
  calculateBMR, calculateTDEE, getCalorieGoalFromTDEE, getMacroTargets,
} from '../utils/calculations';

const STEPS = ['Welcome', 'Personal', 'Body', 'Goal', 'Done'];

const OnboardingScreen = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: '',
    age: '',
    gender: 'male',
    weight: '',
    height: '',
    goal: 'lose',
    activityLevel: 'moderate',
  });

  const update = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const handleNext = () => {
    if (step === 1 && !form.name.trim()) {
      Alert.alert('Missing Info', 'Please enter your name.'); return;
    }
    if (step === 2) {
      if (!form.age || !form.weight || !form.height) {
        Alert.alert('Missing Info', 'Please fill in all body measurements.'); return;
      }
      if (isNaN(form.age) || isNaN(form.weight) || isNaN(form.height)) {
        Alert.alert('Invalid Input', 'Please enter valid numbers.'); return;
      }
    }
    if (step < STEPS.length - 1) setStep(step + 1);
  };

  const handleFinish = async () => {
    const w = parseFloat(form.weight);
    const h = parseFloat(form.height);
    const a = parseInt(form.age);
    const bmr = calculateBMR(w, h, a, form.gender);
    const tdee = calculateTDEE(bmr, form.activityLevel);
    const calorieGoal = getCalorieGoalFromTDEE(tdee, form.goal);
    const macros = getMacroTargets(calorieGoal, form.goal);

    const profile = {
      name: form.name.trim(),
      age: a,
      gender: form.gender,
      weight: w,
      height: h,
      goal: form.goal,
      activityLevel: form.activityLevel,
      bmr,
      tdee,
    };

    await saveUserProfile(profile);
    await saveSettings({
      waterGoal: 8,
      stepsGoal: 10000,
      calorieGoal,
      macros,
      waterReminders: true,
      workoutReminders: true,
      reminderTime: '08:00',
    });
    await setOnboardingDone();
    onComplete && onComplete(profile);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Progress dots */}
        <View style={styles.dotsRow}>
          {STEPS.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, i <= step && styles.dotActive, i === step && styles.dotCurrent]}
            />
          ))}
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {step === 0 && <StepWelcome />}
          {step === 1 && <StepPersonal form={form} update={update} />}
          {step === 2 && <StepBody form={form} update={update} />}
          {step === 3 && <StepGoal form={form} update={update} />}
          {step === 4 && <StepDone form={form} />}
        </ScrollView>

        {/* Buttons */}
        <View style={styles.btnRow}>
          {step > 0 && step < 4 && (
            <TouchableOpacity style={styles.backBtn} onPress={() => setStep(step - 1)}>
              <Text style={styles.backText}>← Back</Text>
            </TouchableOpacity>
          )}
          {step < 4 && (
            <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
              <Text style={styles.nextText}>
                {step === 3 ? 'See My Plan →' : 'Next →'}
              </Text>
            </TouchableOpacity>
          )}
          {step === 4 && (
            <TouchableOpacity style={[styles.nextBtn, { flex: 1 }]} onPress={handleFinish}>
              <Text style={styles.nextText}>Start My Journey 🚀</Text>
            </TouchableOpacity>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

// ─── Step 0: Welcome ───
const StepWelcome = () => (
  <View style={styles.stepContainer}>
    <Text style={styles.bigEmoji}>🔥</Text>
    <Text style={styles.title}>Welcome to FitFuel</Text>
    <Text style={styles.subtitle}>
      Your personal coach for losing fat, building muscle, and living better.
    </Text>
    <View style={styles.featureList}>
      {[
        '📊 Personalized calorie & macro goals',
        '💪 Workout plans for home & gym',
        '🥗 Easy meal & diet tracking',
        '📈 Track your progress over time',
        '💧 Water & step counter',
      ].map((f, i) => (
        <View key={i} style={styles.featureItem}>
          <Text style={styles.featureText}>{f}</Text>
        </View>
      ))}
    </View>
    <Text style={styles.hint}>Let's set up your profile in 2 minutes.</Text>
  </View>
);

// ─── Step 1: Personal Info ───
const StepPersonal = ({ form, update }) => (
  <View style={styles.stepContainer}>
    <Text style={styles.stepTitle}>About You</Text>
    <Text style={styles.stepSubtitle}>Tell us a bit about yourself</Text>

    <Label text="Your Name" />
    <TextInput
      style={styles.input}
      placeholder="Enter your name"
      placeholderTextColor={colors.textMuted}
      value={form.name}
      onChangeText={(v) => update('name', v)}
      autoFocus
    />

    <Label text="Age" />
    <TextInput
      style={styles.input}
      placeholder="e.g. 25"
      placeholderTextColor={colors.textMuted}
      value={form.age}
      onChangeText={(v) => update('age', v)}
      keyboardType="number-pad"
    />

    <Label text="Gender" />
    <SelectRow
      options={[
        { label: '♂ Male', value: 'male' },
        { label: '♀ Female', value: 'female' },
      ]}
      selected={form.gender}
      onSelect={(v) => update('gender', v)}
    />
  </View>
);

// ─── Step 2: Body Measurements ───
const StepBody = ({ form, update }) => (
  <View style={styles.stepContainer}>
    <Text style={styles.stepTitle}>Your Body</Text>
    <Text style={styles.stepSubtitle}>Used to calculate your calorie needs</Text>

    <Label text="Weight (kg)" />
    <TextInput
      style={styles.input}
      placeholder="e.g. 80"
      placeholderTextColor={colors.textMuted}
      value={form.weight}
      onChangeText={(v) => update('weight', v)}
      keyboardType="decimal-pad"
    />

    <Label text="Height (cm)" />
    <TextInput
      style={styles.input}
      placeholder="e.g. 175"
      placeholderTextColor={colors.textMuted}
      value={form.height}
      onChangeText={(v) => update('height', v)}
      keyboardType="decimal-pad"
    />

    <Label text="Activity Level" />
    <SelectRow
      options={[
        { label: '🛋 Sedentary', value: 'sedentary' },
        { label: '🚶 Light', value: 'light' },
        { label: '🏃 Moderate', value: 'moderate' },
        { label: '⚡ Active', value: 'active' },
      ]}
      selected={form.activityLevel}
      onSelect={(v) => update('activityLevel', v)}
      columns={2}
    />
  </View>
);

// ─── Step 3: Fitness Goal ───
const StepGoal = ({ form, update }) => (
  <View style={styles.stepContainer}>
    <Text style={styles.stepTitle}>Your Goal</Text>
    <Text style={styles.stepSubtitle}>What are you training for?</Text>

    {[
      {
        value: 'lose',
        emoji: '🔥',
        label: 'Lose Weight',
        desc: 'Caloric deficit to burn fat',
      },
      {
        value: 'build',
        emoji: '💪',
        label: 'Build Muscle',
        desc: 'Caloric surplus for muscle growth',
      },
      {
        value: 'both',
        emoji: '⚡',
        label: 'Recomp (Both)',
        desc: 'Lose fat and gain muscle together',
      },
    ].map((g) => (
      <TouchableOpacity
        key={g.value}
        style={[
          styles.goalCard,
          form.goal === g.value && styles.goalCardSelected,
        ]}
        onPress={() => update('goal', g.value)}
        activeOpacity={0.8}
      >
        <Text style={styles.goalEmoji}>{g.emoji}</Text>
        <View style={{ flex: 1 }}>
          <Text style={[styles.goalLabel, form.goal === g.value && { color: colors.accent }]}>
            {g.label}
          </Text>
          <Text style={styles.goalDesc}>{g.desc}</Text>
        </View>
        <View style={[styles.radio, form.goal === g.value && styles.radioSelected]}>
          {form.goal === g.value && <View style={styles.radioDot} />}
        </View>
      </TouchableOpacity>
    ))}
  </View>
);

// ─── Step 4: Summary ───
const StepDone = ({ form }) => {
  const w = parseFloat(form.weight) || 0;
  const h = parseFloat(form.height) || 0;
  const a = parseInt(form.age) || 0;
  const bmr = calculateBMR(w, h, a, form.gender);
  const tdee = calculateTDEE(bmr, form.activityLevel);
  const calorieGoal = getCalorieGoalFromTDEE(tdee, form.goal);
  const macros = getMacroTargets(calorieGoal, form.goal);
  const goalLabel = { lose: 'Lose Weight', build: 'Build Muscle', both: 'Recomp' }[form.goal];

  return (
    <View style={styles.stepContainer}>
      <Text style={styles.bigEmoji}>🎯</Text>
      <Text style={styles.title}>Your Plan is Ready!</Text>
      <Text style={styles.subtitle}>Here's what we've calculated for you:</Text>

      <View style={styles.summaryCard}>
        <SummaryRow label="Name" value={form.name} />
        <SummaryRow label="Goal" value={goalLabel} />
        <SummaryRow label="Daily Calories" value={`${calorieGoal} kcal`} highlight />
        <SummaryRow label="Protein" value={`${macros.protein}g`} color={colors.protein} />
        <SummaryRow label="Carbs" value={`${macros.carbs}g`} color={colors.carbs} />
        <SummaryRow label="Fat" value={`${macros.fat}g`} color={colors.fat} />
        <SummaryRow label="Daily Steps" value="10,000" />
        <SummaryRow label="Daily Water" value="8 glasses" />
      </View>
    </View>
  );
};

// ─── Helper Components ───
const Label = ({ text }) => (
  <Text style={styles.label}>{text}</Text>
);

const SelectRow = ({ options, selected, onSelect, columns = 1 }) => (
  <View style={[styles.selectRow, columns === 2 && styles.selectGrid]}>
    {options.map((opt) => (
      <TouchableOpacity
        key={opt.value}
        style={[
          styles.selectBtn,
          columns === 2 && styles.selectBtnHalf,
          selected === opt.value && styles.selectBtnActive,
        ]}
        onPress={() => onSelect(opt.value)}
      >
        <Text style={[styles.selectText, selected === opt.value && styles.selectTextActive]}>
          {opt.label}
        </Text>
      </TouchableOpacity>
    ))}
  </View>
);

const SummaryRow = ({ label, value, highlight, color }) => (
  <View style={styles.summaryRow}>
    <Text style={styles.summaryLabel}>{label}</Text>
    <Text style={[
      styles.summaryValue,
      highlight && { color: colors.accent, fontWeight: 'bold', fontSize: 16 },
      color && { color },
    ]}>
      {value}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingTop: 20,
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.border,
  },
  dotActive: {
    backgroundColor: colors.accent + '50',
    width: 20,
  },
  dotCurrent: {
    backgroundColor: colors.accent,
    width: 24,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 20,
  },
  stepContainer: {
    flex: 1,
  },
  bigEmoji: {
    fontSize: 64,
    textAlign: 'center',
    marginBottom: 16,
    marginTop: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  featureList: {
    marginBottom: 24,
    gap: 8,
  },
  featureItem: {
    backgroundColor: colors.card,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  featureText: {
    fontSize: 14,
    color: colors.text,
  },
  hint: {
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: 13,
  },
  stepTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 6,
  },
  stepSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 8,
    marginTop: 4,
    fontWeight: '600',
  },
  input: {
    backgroundColor: colors.card,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  selectRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  selectGrid: {
    flexWrap: 'wrap',
  },
  selectBtn: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  selectBtnHalf: {
    flexBasis: '45%',
    flexGrow: 0,
  },
  selectBtnActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accent + '18',
  },
  selectText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  selectTextActive: {
    color: colors.accent,
    fontWeight: '700',
  },
  goalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  goalCardSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accent + '10',
  },
  goalEmoji: {
    fontSize: 28,
  },
  goalLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  goalDesc: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: colors.accent,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.accent,
  },
  summaryCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  summaryLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  summaryValue: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '600',
  },
  btnRow: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingBottom: 24,
    paddingTop: 12,
    gap: 12,
  },
  backBtn: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  backText: {
    color: colors.textSecondary,
    fontSize: 15,
    fontWeight: '600',
  },
  nextBtn: {
    flex: 1,
    backgroundColor: colors.accent,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  nextText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default OnboardingScreen;
