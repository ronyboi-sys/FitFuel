import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import colors from '../theme/colors';
import ProgressRing from '../components/ProgressRing';
import {
  loadUserProfile, loadSettings, loadTodayMeals,
  loadTodayWater, loadTodaySteps, loadTodayWorkouts,
} from '../utils/storage';
import { calcMealTotals, stepsProgress, waterProgress, pct } from '../utils/calculations';
import { getDailyQuote } from '../data/quotes';

const DashboardScreen = ({ navigation }) => {
  const [profile, setProfile] = useState(null);
  const [settings, setSettings] = useState(null);
  const [totals, setTotals] = useState({ calories: 0, protein: 0, carbs: 0, fat: 0 });
  const [water, setWater] = useState(0);
  const [steps, setSteps] = useState(0);
  const [workoutsDone, setWorkoutsDone] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const quote = getDailyQuote();

  const load = useCallback(async () => {
    const [p, s, meals, w, st, wd] = await Promise.all([
      loadUserProfile(),
      loadSettings(),
      loadTodayMeals(),
      loadTodayWater(),
      loadTodaySteps(),
      loadTodayWorkouts(),
    ]);
    setProfile(p);
    setSettings(s);
    setTotals(calcMealTotals(meals));
    setWater(w);
    setSteps(st);
    setWorkoutsDone(wd);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const calorieGoal = settings?.calorieGoal || 2000;
  const waterGoal = settings?.waterGoal || 8;
  const stepsGoal = settings?.stepsGoal || 10000;
  const calPct = pct(totals.calories, calorieGoal);
  const wPct = waterProgress(water, waterGoal);
  const sPct = stepsProgress(steps, stepsGoal);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting()} 👋</Text>
            <Text style={styles.name}>{profile?.name || 'Athlete'}</Text>
          </View>
          <View style={styles.goalBadge}>
            <Text style={styles.goalBadgeText}>
              {profile?.goal === 'lose' ? '🔥 Fat Loss' :
               profile?.goal === 'build' ? '💪 Muscle' : '⚡ Recomp'}
            </Text>
          </View>
        </View>

        {/* Quote Card */}
        <View style={styles.quoteCard}>
          <Text style={styles.quoteIcon}>💬</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.quoteText}>"{quote.text}"</Text>
            <Text style={styles.quoteAuthor}>— {quote.author}</Text>
          </View>
        </View>

        {/* Daily Rings */}
        <Text style={styles.sectionTitle}>Today's Progress</Text>
        <View style={styles.ringsRow}>
          <RingCard
            label="Calories"
            progress={calPct / 100}
            label2={`${totals.calories}`}
            sub={`/ ${calorieGoal}`}
            color={colors.accent}
          />
          <RingCard
            label="Water"
            progress={wPct}
            label2={`${water}`}
            sub={`/ ${waterGoal} 💧`}
            color={colors.info}
          />
          <RingCard
            label="Steps"
            progress={sPct}
            label2={`${steps >= 1000 ? (steps / 1000).toFixed(1) + 'k' : steps}`}
            sub={`/ ${stepsGoal >= 1000 ? stepsGoal / 1000 + 'k' : stepsGoal}`}
            color={colors.success}
          />
        </View>

        {/* Macro Summary */}
        <View style={styles.macroCard}>
          <Text style={styles.macroTitle}>Macros Today</Text>
          <View style={styles.macrosRow}>
            <MacroStat label="Protein" value={totals.protein} color={colors.protein} unit="g" />
            <MacroStat label="Carbs" value={totals.carbs} color={colors.carbs} unit="g" />
            <MacroStat label="Fat" value={totals.fat} color={colors.fat} unit="g" />
          </View>
          {/* Calorie bar */}
          <View style={styles.calBarBg}>
            <View style={[styles.calBarFill, { width: `${Math.min(calPct, 100)}%` }]} />
          </View>
          <Text style={styles.calBarLabel}>{calPct}% of daily goal ({calorieGoal} kcal)</Text>
        </View>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          {[
            { emoji: '🥗', label: 'Log Meal', tab: 'Diet' },
            { emoji: '💪', label: 'Start Workout', tab: 'Workouts' },
            { emoji: '💧', label: 'Log Water', screen: 'Water', tab: 'More' },
            { emoji: '📈', label: 'Progress', tab: 'Progress' },
          ].map((a) => (
            <TouchableOpacity
              key={a.label}
              style={styles.actionBtn}
              onPress={() => {
                if (a.screen) {
                  navigation.navigate(a.tab, { screen: a.screen });
                } else {
                  navigation.navigate(a.tab);
                }
              }}
              activeOpacity={0.7}
            >
              <Text style={styles.actionEmoji}>{a.emoji}</Text>
              <Text style={styles.actionLabel}>{a.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Workout Status */}
        <View style={styles.workoutStatus}>
          <Text style={styles.workoutStatusTitle}>
            {workoutsDone.length > 0 ? '✅ Workout Logged Today' : '🏋️ No Workout Yet Today'}
          </Text>
          <Text style={styles.workoutStatusSub}>
            {workoutsDone.length > 0
              ? `${workoutsDone.length} workout${workoutsDone.length > 1 ? 's' : ''} completed`
              : "Tap 'Start Workout' to get moving!"}
          </Text>
        </View>

        {/* Stats Row */}
        <Text style={styles.sectionTitle}>Your Stats</Text>
        <View style={styles.statsGrid}>
          <StatCard label="Weight" value={profile?.weight ? `${profile.weight} kg` : '–'} emoji="⚖️" />
          <StatCard label="Height" value={profile?.height ? `${profile.height} cm` : '–'} emoji="📏" />
          <StatCard
            label="BMR"
            value={profile?.bmr ? `${Math.round(profile.bmr)} cal` : '–'}
            emoji="🔥"
          />
          <StatCard
            label="TDEE"
            value={profile?.tdee ? `${profile.tdee} cal` : '–'}
            emoji="⚡"
          />
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const RingCard = ({ label, progress, label2, sub, color }) => (
  <View style={styles.ringCard}>
    <ProgressRing
      progress={progress}
      size={76}
      strokeWidth={7}
      color={color}
      label={label2}
      subLabel=""
    />
    <Text style={[styles.ringLabel, { color }]}>{label}</Text>
    <Text style={styles.ringSub}>{sub}</Text>
  </View>
);

const MacroStat = ({ label, value, color, unit }) => (
  <View style={styles.macroStat}>
    <Text style={[styles.macroStatValue, { color }]}>{Math.round(value)}{unit}</Text>
    <Text style={styles.macroStatLabel}>{label}</Text>
  </View>
);

const StatCard = ({ label, value, emoji }) => (
  <View style={styles.statCard}>
    <Text style={styles.statEmoji}>{emoji}</Text>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 30 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'flex-start', marginBottom: 20,
  },
  greeting: { fontSize: 14, color: colors.textSecondary },
  name: { fontSize: 26, fontWeight: 'bold', color: colors.text, marginTop: 2 },
  goalBadge: {
    backgroundColor: colors.accent + '20',
    borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 1, borderColor: colors.accent + '40',
  },
  goalBadgeText: { color: colors.accent, fontSize: 12, fontWeight: '700' },
  quoteCard: {
    flexDirection: 'row', backgroundColor: colors.card, borderRadius: 14,
    padding: 16, marginBottom: 24, borderWidth: 1, borderColor: colors.border,
    alignItems: 'flex-start', gap: 12,
  },
  quoteIcon: { fontSize: 20, marginTop: 2 },
  quoteText: { fontSize: 13, color: colors.text, fontStyle: 'italic', lineHeight: 20, marginBottom: 4 },
  quoteAuthor: { fontSize: 11, color: colors.textSecondary, fontWeight: '600' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: colors.text, marginBottom: 14 },
  ringsRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    marginBottom: 24, gap: 10,
  },
  ringCard: {
    flex: 1, backgroundColor: colors.card, borderRadius: 14, padding: 14,
    alignItems: 'center', borderWidth: 1, borderColor: colors.border,
  },
  ringLabel: { fontSize: 12, fontWeight: '700', marginTop: 8 },
  ringSub: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  macroCard: {
    backgroundColor: colors.card, borderRadius: 14, padding: 16,
    marginBottom: 24, borderWidth: 1, borderColor: colors.border,
  },
  macroTitle: { fontSize: 15, fontWeight: '700', color: colors.text, marginBottom: 12 },
  macrosRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 14 },
  macroStat: { alignItems: 'center' },
  macroStatValue: { fontSize: 22, fontWeight: 'bold' },
  macroStatLabel: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
  calBarBg: {
    height: 8, backgroundColor: colors.border, borderRadius: 4, overflow: 'hidden', marginBottom: 6,
  },
  calBarFill: {
    height: '100%', backgroundColor: colors.accent, borderRadius: 4,
  },
  calBarLabel: { fontSize: 11, color: colors.textSecondary, textAlign: 'right' },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  actionBtn: {
    flex: 1, flexBasis: '45%', backgroundColor: colors.card, borderRadius: 14,
    padding: 16, alignItems: 'center', borderWidth: 1, borderColor: colors.border,
  },
  actionEmoji: { fontSize: 28, marginBottom: 6 },
  actionLabel: { fontSize: 13, color: colors.text, fontWeight: '600' },
  workoutStatus: {
    backgroundColor: colors.card, borderRadius: 14, padding: 16,
    marginBottom: 24, borderWidth: 1, borderColor: colors.border,
  },
  workoutStatusTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 4 },
  workoutStatusSub: { fontSize: 13, color: colors.textSecondary },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statCard: {
    flex: 1, flexBasis: '45%', backgroundColor: colors.card, borderRadius: 14,
    padding: 14, alignItems: 'center', borderWidth: 1, borderColor: colors.border,
  },
  statEmoji: { fontSize: 22, marginBottom: 6 },
  statValue: { fontSize: 18, fontWeight: 'bold', color: colors.text },
  statLabel: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
});

export default DashboardScreen;
