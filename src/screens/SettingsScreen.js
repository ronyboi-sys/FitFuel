import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, SafeAreaView,
  TextInput, TouchableOpacity, Alert, Switch,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import colors from '../theme/colors';
import {
  loadUserProfile, saveUserProfile,
  loadSettings, saveSettings,
  clearAllData,
} from '../utils/storage';
import {
  calculateBMR, calculateTDEE, getCalorieGoalFromTDEE, getMacroTargets,
} from '../utils/calculations';

const ACTIVITY_OPTIONS = [
  { value: 'sedentary', label: '🛋 Sedentary', sub: 'Little or no exercise' },
  { value: 'light', label: '🚶 Light', sub: '1–3 days/week' },
  { value: 'moderate', label: '🏃 Moderate', sub: '3–5 days/week' },
  { value: 'active', label: '⚡ Active', sub: '6–7 days/week' },
];

const GOAL_OPTIONS = [
  { value: 'lose', label: '🔥 Lose Weight', sub: 'Caloric deficit' },
  { value: 'build', label: '💪 Build Muscle', sub: 'Caloric surplus' },
  { value: 'both', label: '⚡ Recomp', sub: 'Maintenance + recomp' },
];

const SettingsScreen = () => {
  const [profile, setProfile] = useState(null);
  const [settings, setSettings] = useState(null);
  const [form, setForm] = useState({
    name: '',
    weight: '',
    height: '',
    age: '',
    gender: 'male',
    goal: 'lose',
    activityLevel: 'moderate',
  });
  const [notifSettings, setNotifSettings] = useState({
    waterReminders: true,
    workoutReminders: true,
  });
  const [goals, setGoals] = useState({
    waterGoal: '8',
    stepsGoal: '10000',
    calorieGoal: '2000',
  });
  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState('profile');

  const load = useCallback(async () => {
    const [p, s] = await Promise.all([loadUserProfile(), loadSettings()]);
    if (p) {
      setProfile(p);
      setForm({
        name: p.name || '',
        weight: p.weight ? String(p.weight) : '',
        height: p.height ? String(p.height) : '',
        age: p.age ? String(p.age) : '',
        gender: p.gender || 'male',
        goal: p.goal || 'lose',
        activityLevel: p.activityLevel || 'moderate',
      });
    }
    if (s) {
      setSettings(s);
      setNotifSettings({
        waterReminders: s.waterReminders !== false,
        workoutReminders: s.workoutReminders !== false,
      });
      setGoals({
        waterGoal: String(s.waterGoal || 8),
        stepsGoal: String(s.stepsGoal || 10000),
        calorieGoal: String(s.calorieGoal || 2000),
      });
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const updateForm = (key, val) => setForm((f) => ({ ...f, [key]: val }));
  const updateGoals = (key, val) => setGoals((g) => ({ ...g, [key]: val }));
  const updateNotif = (key, val) => setNotifSettings((n) => ({ ...n, [key]: val }));

  const handleSaveProfile = async () => {
    if (!form.name.trim()) {
      Alert.alert('Missing Info', 'Please enter your name.'); return;
    }
    const w = parseFloat(form.weight);
    const h = parseFloat(form.height);
    const a = parseInt(form.age);
    if (!form.weight || isNaN(w) || w < 20 || w > 400) {
      Alert.alert('Invalid Weight', 'Please enter a valid weight (20–400 kg).'); return;
    }
    if (!form.height || isNaN(h) || h < 100 || h > 250) {
      Alert.alert('Invalid Height', 'Please enter a valid height (100–250 cm).'); return;
    }

    setSaving(true);
    try {
      const bmr = calculateBMR(w, h, a || 25, form.gender);
      const tdee = calculateTDEE(bmr, form.activityLevel);
      const calorieGoal = getCalorieGoalFromTDEE(tdee, form.goal);
      const macros = getMacroTargets(calorieGoal, form.goal);

      const updatedProfile = {
        ...(profile || {}),
        name: form.name.trim(),
        weight: w,
        height: h,
        age: a || profile?.age || 25,
        gender: form.gender,
        goal: form.goal,
        activityLevel: form.activityLevel,
        bmr,
        tdee,
      };
      await saveUserProfile(updatedProfile);

      // Update calorie goal in settings too
      const updatedSettings = {
        ...(settings || {}),
        calorieGoal,
        macros,
        waterReminders: notifSettings.waterReminders,
        workoutReminders: notifSettings.workoutReminders,
        waterGoal: parseInt(goals.waterGoal) || 8,
        stepsGoal: parseInt(goals.stepsGoal) || 10000,
      };
      await saveSettings(updatedSettings);
      setProfile(updatedProfile);
      setSettings(updatedSettings);
      Alert.alert('✅ Saved!', 'Your profile has been updated. Calorie goals recalculated.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveGoals = async () => {
    const wg = parseInt(goals.waterGoal);
    const sg = parseInt(goals.stepsGoal);
    const cg = parseInt(goals.calorieGoal);
    if (isNaN(wg) || wg < 1 || wg > 20) {
      Alert.alert('Invalid', 'Water goal must be between 1 and 20 glasses.'); return;
    }
    if (isNaN(sg) || sg < 1000 || sg > 50000) {
      Alert.alert('Invalid', 'Steps goal must be between 1,000 and 50,000.'); return;
    }
    if (isNaN(cg) || cg < 500 || cg > 10000) {
      Alert.alert('Invalid', 'Calorie goal must be between 500 and 10,000.'); return;
    }

    const updated = {
      ...(settings || {}),
      waterGoal: wg,
      stepsGoal: sg,
      calorieGoal: cg,
      waterReminders: notifSettings.waterReminders,
      workoutReminders: notifSettings.workoutReminders,
    };
    await saveSettings(updated);
    setSettings(updated);
    Alert.alert('✅ Goals Saved!', 'Your daily goals have been updated.');
  };

  const handleClearData = () => {
    Alert.alert(
      '⚠️ Clear All Data',
      'This will permanently delete all your logs, meals, weight entries, and settings. Your profile will also be reset. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Everything',
          style: 'destructive',
          onPress: async () => {
            await clearAllData();
            Alert.alert(
              'Data Cleared',
              'All data has been deleted. Please restart the app.',
              [{ text: 'OK' }]
            );
          },
        },
      ]
    );
  };

  const tabs = [
    { key: 'profile', label: 'Profile', emoji: '👤' },
    { key: 'goals', label: 'Goals', emoji: '🎯' },
    { key: 'notifications', label: 'Notifs', emoji: '🔔' },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Tab Switcher */}
        <View style={styles.tabRow}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tabBtn, activeSection === tab.key && styles.tabBtnActive]}
              onPress={() => setActiveSection(tab.key)}
            >
              <Text style={[styles.tabBtnText, activeSection === tab.key && styles.tabBtnTextActive]}>
                {tab.emoji} {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Profile Section */}
          {activeSection === 'profile' && (
            <View>
              <SectionHeader title="Personal Info" emoji="👤" />

              <InputField
                label="Name"
                placeholder="Your name"
                value={form.name}
                onChangeText={(v) => updateForm('name', v)}
              />
              <View style={styles.rowInputs}>
                <View style={{ flex: 1 }}>
                  <InputField
                    label="Weight (kg)"
                    placeholder="e.g. 75"
                    value={form.weight}
                    onChangeText={(v) => updateForm('weight', v)}
                    keyboardType="decimal-pad"
                  />
                </View>
                <View style={{ width: 12 }} />
                <View style={{ flex: 1 }}>
                  <InputField
                    label="Height (cm)"
                    placeholder="e.g. 175"
                    value={form.height}
                    onChangeText={(v) => updateForm('height', v)}
                    keyboardType="decimal-pad"
                  />
                </View>
              </View>
              <View style={styles.rowInputs}>
                <View style={{ flex: 1 }}>
                  <InputField
                    label="Age"
                    placeholder="e.g. 25"
                    value={form.age}
                    onChangeText={(v) => updateForm('age', v)}
                    keyboardType="number-pad"
                  />
                </View>
                <View style={{ width: 12 }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>Gender</Text>
                  <View style={styles.genderRow}>
                    {['male', 'female'].map((g) => (
                      <TouchableOpacity
                        key={g}
                        style={[styles.genderBtn, form.gender === g && styles.genderBtnActive]}
                        onPress={() => updateForm('gender', g)}
                      >
                        <Text style={[styles.genderBtnText, form.gender === g && styles.genderBtnTextActive]}>
                          {g === 'male' ? '♂ Male' : '♀ Female'}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>

              <SectionHeader title="Fitness Goal" emoji="🎯" />
              {GOAL_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt.value}
                  style={[styles.optionCard, form.goal === opt.value && styles.optionCardActive]}
                  onPress={() => updateForm('goal', opt.value)}
                  activeOpacity={0.8}
                >
                  <View style={styles.optionLeft}>
                    <Text style={styles.optionLabel}>{opt.label}</Text>
                    <Text style={styles.optionSub}>{opt.sub}</Text>
                  </View>
                  <View style={[styles.radio, form.goal === opt.value && styles.radioActive]}>
                    {form.goal === opt.value && <View style={styles.radioDot} />}
                  </View>
                </TouchableOpacity>
              ))}

              <SectionHeader title="Activity Level" emoji="🏃" />
              {ACTIVITY_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt.value}
                  style={[styles.optionCard, form.activityLevel === opt.value && styles.optionCardActive]}
                  onPress={() => updateForm('activityLevel', opt.value)}
                  activeOpacity={0.8}
                >
                  <View style={styles.optionLeft}>
                    <Text style={styles.optionLabel}>{opt.label}</Text>
                    <Text style={styles.optionSub}>{opt.sub}</Text>
                  </View>
                  <View style={[styles.radio, form.activityLevel === opt.value && styles.radioActive]}>
                    {form.activityLevel === opt.value && <View style={styles.radioDot} />}
                  </View>
                </TouchableOpacity>
              ))}

              <TouchableOpacity
                style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
                onPress={handleSaveProfile}
                disabled={saving}
                activeOpacity={0.8}
              >
                <Text style={styles.saveBtnText}>{saving ? 'Saving...' : '💾 Save Profile'}</Text>
              </TouchableOpacity>

              {/* Stats from saved profile */}
              {profile?.bmr && (
                <View style={styles.statsCard}>
                  <Text style={styles.statsCardTitle}>📊 Your Calculated Stats</Text>
                  <StatRow label="BMR" value={`${Math.round(profile.bmr)} kcal/day`} />
                  <StatRow label="TDEE" value={`${profile.tdee} kcal/day`} />
                  <StatRow label="Daily Goal" value={`${settings?.calorieGoal || '–'} kcal`} highlight />
                </View>
              )}
            </View>
          )}

          {/* Goals Section */}
          {activeSection === 'goals' && (
            <View>
              <SectionHeader title="Daily Goals" emoji="🎯" />

              <InputField
                label="💧 Water Goal (glasses)"
                placeholder="e.g. 8"
                value={goals.waterGoal}
                onChangeText={(v) => updateGoals('waterGoal', v)}
                keyboardType="number-pad"
              />
              <InputField
                label="👟 Steps Goal"
                placeholder="e.g. 10000"
                value={goals.stepsGoal}
                onChangeText={(v) => updateGoals('stepsGoal', v)}
                keyboardType="number-pad"
              />
              <InputField
                label="🔥 Calorie Goal (kcal)"
                placeholder="e.g. 2000"
                value={goals.calorieGoal}
                onChangeText={(v) => updateGoals('calorieGoal', v)}
                keyboardType="number-pad"
              />

              <View style={styles.goalTip}>
                <Text style={styles.goalTipText}>
                  💡 Tip: Your calorie goal is automatically calculated from your profile. You can override it here.
                </Text>
              </View>

              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveGoals} activeOpacity={0.8}>
                <Text style={styles.saveBtnText}>💾 Save Goals</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Notifications Section */}
          {activeSection === 'notifications' && (
            <View>
              <SectionHeader title="Notifications" emoji="🔔" />

              <View style={styles.toggleCard}>
                <View style={styles.toggleLeft}>
                  <Text style={styles.toggleTitle}>💧 Water Reminders</Text>
                  <Text style={styles.toggleSub}>Reminded to drink water every 2 hours</Text>
                </View>
                <Switch
                  value={notifSettings.waterReminders}
                  onValueChange={(v) => updateNotif('waterReminders', v)}
                  trackColor={{ false: colors.border, true: colors.accent + '80' }}
                  thumbColor={notifSettings.waterReminders ? colors.accent : colors.textMuted}
                />
              </View>

              <View style={styles.toggleCard}>
                <View style={styles.toggleLeft}>
                  <Text style={styles.toggleTitle}>💪 Workout Reminders</Text>
                  <Text style={styles.toggleSub}>Daily reminder to complete a workout</Text>
                </View>
                <Switch
                  value={notifSettings.workoutReminders}
                  onValueChange={(v) => updateNotif('workoutReminders', v)}
                  trackColor={{ false: colors.border, true: colors.accent + '80' }}
                  thumbColor={notifSettings.workoutReminders ? colors.accent : colors.textMuted}
                />
              </View>

              <TouchableOpacity
                style={styles.saveBtn}
                onPress={async () => {
                  const updated = {
                    ...(settings || {}),
                    waterReminders: notifSettings.waterReminders,
                    workoutReminders: notifSettings.workoutReminders,
                  };
                  await saveSettings(updated);
                  setSettings(updated);
                  Alert.alert('✅ Saved!', 'Notification preferences updated.');
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.saveBtnText}>💾 Save Preferences</Text>
              </TouchableOpacity>

              {/* Danger Zone */}
              <SectionHeader title="Danger Zone" emoji="⚠️" />
              <View style={styles.dangerCard}>
                <Text style={styles.dangerText}>
                  Clearing data will permanently remove all your logs, meals, progress entries, and settings. Your onboarding will be reset.
                </Text>
                <TouchableOpacity
                  style={styles.clearBtn}
                  onPress={handleClearData}
                  activeOpacity={0.8}
                >
                  <Text style={styles.clearBtnText}>🗑️ Clear All Data</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          <View style={{ height: 30 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

// ─── Helper Components ───
const SectionHeader = ({ title, emoji }) => (
  <View style={styles.sectionHeader}>
    <Text style={styles.sectionEmoji}>{emoji}</Text>
    <Text style={styles.sectionTitle}>{title}</Text>
  </View>
);

const InputField = ({ label, placeholder, value, onChangeText, keyboardType }) => (
  <View style={styles.inputGroup}>
    <Text style={styles.inputLabel}>{label}</Text>
    <TextInput
      style={styles.input}
      placeholder={placeholder}
      placeholderTextColor={colors.textMuted}
      value={value}
      onChangeText={onChangeText}
      keyboardType={keyboardType}
    />
  </View>
);

const StatRow = ({ label, value, highlight }) => (
  <View style={styles.statRow}>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={[styles.statValue, highlight && { color: colors.accent, fontWeight: 'bold' }]}>
      {value}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  tabBtn: {
    flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center',
    backgroundColor: 'transparent',
  },
  tabBtnActive: { backgroundColor: colors.accent },
  tabBtnText: { fontSize: 12, color: colors.textSecondary, fontWeight: '600' },
  tabBtnTextActive: { color: '#fff', fontWeight: '700' },

  scroll: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 30 },

  sectionHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginTop: 8, marginBottom: 12,
  },
  sectionEmoji: { fontSize: 18 },
  sectionTitle: { fontSize: 17, fontWeight: 'bold', color: colors.text },

  inputGroup: { marginBottom: 12 },
  inputLabel: { fontSize: 13, color: colors.textSecondary, fontWeight: '600', marginBottom: 6 },
  input: {
    backgroundColor: colors.card, borderRadius: 12, paddingHorizontal: 14,
    paddingVertical: 12, fontSize: 15, color: colors.text,
    borderWidth: 1, borderColor: colors.border,
  },
  rowInputs: { flexDirection: 'row' },

  genderRow: { flexDirection: 'row', gap: 8 },
  genderBtn: {
    flex: 1, backgroundColor: colors.card, borderRadius: 10, paddingVertical: 12,
    alignItems: 'center', borderWidth: 1, borderColor: colors.border,
  },
  genderBtnActive: { backgroundColor: colors.accent + '20', borderColor: colors.accent },
  genderBtnText: { fontSize: 13, color: colors.textSecondary, fontWeight: '500' },
  genderBtnTextActive: { color: colors.accent, fontWeight: '700' },

  optionCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card,
    borderRadius: 12, padding: 14, marginBottom: 10,
    borderWidth: 1, borderColor: colors.border,
  },
  optionCardActive: { borderColor: colors.accent, backgroundColor: colors.accent + '10' },
  optionLeft: { flex: 1 },
  optionLabel: { fontSize: 15, fontWeight: '600', color: colors.text },
  optionSub: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  radio: {
    width: 22, height: 22, borderRadius: 11, borderWidth: 2,
    borderColor: colors.border, alignItems: 'center', justifyContent: 'center',
  },
  radioActive: { borderColor: colors.accent },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent },

  saveBtn: {
    backgroundColor: colors.accent, borderRadius: 14, paddingVertical: 15,
    alignItems: 'center', marginTop: 8, marginBottom: 16,
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },

  statsCard: {
    backgroundColor: colors.card, borderRadius: 14, padding: 16,
    marginBottom: 16, borderWidth: 1, borderColor: colors.border,
  },
  statsCardTitle: { fontSize: 14, fontWeight: '700', color: colors.text, marginBottom: 12 },
  statRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  statLabel: { fontSize: 14, color: colors.textSecondary },
  statValue: { fontSize: 14, color: colors.text, fontWeight: '600' },

  goalTip: {
    backgroundColor: colors.card, borderRadius: 12, padding: 12,
    marginBottom: 12, borderWidth: 1, borderColor: colors.border,
    borderLeftWidth: 3, borderLeftColor: colors.accent,
  },
  goalTipText: { fontSize: 13, color: colors.textSecondary, lineHeight: 19 },

  toggleCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card,
    borderRadius: 14, padding: 16, marginBottom: 12,
    borderWidth: 1, borderColor: colors.border,
  },
  toggleLeft: { flex: 1 },
  toggleTitle: { fontSize: 15, fontWeight: '600', color: colors.text },
  toggleSub: { fontSize: 12, color: colors.textSecondary, marginTop: 3 },

  dangerCard: {
    backgroundColor: colors.danger + '10', borderRadius: 14, padding: 16,
    borderWidth: 1, borderColor: colors.danger + '40', marginBottom: 16,
  },
  dangerText: { fontSize: 13, color: colors.textSecondary, lineHeight: 20, marginBottom: 14 },
  clearBtn: {
    backgroundColor: colors.danger, borderRadius: 12, paddingVertical: 12, alignItems: 'center',
  },
  clearBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
});

export default SettingsScreen;
