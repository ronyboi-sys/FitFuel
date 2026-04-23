import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, SafeAreaView,
  TouchableOpacity, RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import colors from '../theme/colors';
import WorkoutCard from '../components/WorkoutCard';
import { workoutPlans } from '../data/workouts';
import { loadTodayWorkouts } from '../utils/storage';

const TYPES = ['all', 'home', 'gym'];
const LEVELS = ['all', 'beginner', 'intermediate', 'advanced'];

const WorkoutScreen = ({ navigation }) => {
  const [typeFilter, setTypeFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [completedToday, setCompletedToday] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadCompleted = useCallback(async () => {
    const done = await loadTodayWorkouts();
    setCompletedToday(done);
  }, []);

  useFocusEffect(useCallback(() => { loadCompleted(); }, [loadCompleted]));

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCompleted();
    setRefreshing(false);
  };

  const filtered = workoutPlans.filter((w) => {
    const typeOk = typeFilter === 'all' || w.type === typeFilter;
    const levelOk = levelFilter === 'all' || w.level === levelFilter;
    return typeOk && levelOk;
  });

  const completedCount = workoutPlans.filter((w) =>
    completedToday.includes(w.id)
  ).length;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Workouts 💪</Text>
          {completedCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>✅ {completedCount} done today</Text>
            </View>
          )}
        </View>

        {/* Summary stats */}
        <View style={styles.statsRow}>
          <StatPill label="Total Plans" value={workoutPlans.length} emoji="📋" />
          <StatPill label="Home" value={workoutPlans.filter((w) => w.type === 'home').length} emoji="🏠" />
          <StatPill label="Gym" value={workoutPlans.filter((w) => w.type === 'gym').length} emoji="🏋️" />
        </View>

        {/* Type filter */}
        <Text style={styles.filterLabel}>Type</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
          {TYPES.map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.filterBtn, typeFilter === t && styles.filterBtnActive]}
              onPress={() => setTypeFilter(t)}
              activeOpacity={0.8}
            >
              <Text style={[styles.filterBtnText, typeFilter === t && styles.filterBtnTextActive]}>
                {t === 'all' ? '⚡ All' : t === 'home' ? '🏠 Home' : '🏋️ Gym'}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Level filter */}
        <Text style={styles.filterLabel}>Difficulty</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
          {LEVELS.map((l) => (
            <TouchableOpacity
              key={l}
              style={[styles.filterBtn, levelFilter === l && styles.filterBtnActive]}
              onPress={() => setLevelFilter(l)}
              activeOpacity={0.8}
            >
              <Text style={[styles.filterBtnText, levelFilter === l && styles.filterBtnTextActive]}>
                {l === 'all' ? '⚡ All' :
                 l === 'beginner' ? '🟢 Beginner' :
                 l === 'intermediate' ? '🟡 Intermediate' : '🔴 Advanced'}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Results count */}
        <Text style={styles.resultsLabel}>
          {filtered.length} plan{filtered.length !== 1 ? 's' : ''} found
        </Text>

        {/* Workout cards */}
        {filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🔍</Text>
            <Text style={styles.emptyText}>No workouts match your filters.</Text>
            <TouchableOpacity
              onPress={() => { setTypeFilter('all'); setLevelFilter('all'); }}
              style={styles.resetBtn}
            >
              <Text style={styles.resetBtnText}>Reset Filters</Text>
            </TouchableOpacity>
          </View>
        ) : (
          filtered.map((workout) => (
            <WorkoutCard
              key={workout.id}
              workout={workout}
              completed={completedToday.includes(workout.id)}
              onPress={() => navigation.navigate('WorkoutDetail', { workout })}
            />
          ))
        )}

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const StatPill = ({ label, value, emoji }) => (
  <View style={styles.statPill}>
    <Text style={styles.statPillEmoji}>{emoji}</Text>
    <Text style={styles.statPillValue}>{value}</Text>
    <Text style={styles.statPillLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 30 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
  },
  badge: {
    backgroundColor: colors.success + '20',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: colors.success + '40',
  },
  badgeText: {
    color: colors.success,
    fontSize: 12,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  statPill: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  statPillEmoji: { fontSize: 18, marginBottom: 4 },
  statPillValue: { fontSize: 18, fontWeight: 'bold', color: colors.text },
  statPillLabel: { fontSize: 10, color: colors.textSecondary, marginTop: 2 },
  filterLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  filterRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  filterBtn: {
    backgroundColor: colors.card,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterBtnActive: {
    backgroundColor: colors.accent + '20',
    borderColor: colors.accent,
  },
  filterBtnText: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  filterBtnTextActive: {
    color: colors.accent,
    fontWeight: '700',
  },
  resultsLabel: {
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: 12,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 16,
  },
  resetBtn: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  resetBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
});

export default WorkoutScreen;
