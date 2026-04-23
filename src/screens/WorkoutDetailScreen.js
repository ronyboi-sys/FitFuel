import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, SafeAreaView,
  TouchableOpacity, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import colors from '../theme/colors';
import { logWorkout, loadTodayWorkouts } from '../utils/storage';
import { getLevelColor } from '../data/workouts';

const WorkoutDetailScreen = ({ route, navigation }) => {
  const { workout } = route.params;
  const [completed, setCompleted] = useState(false);
  const [expandedExercise, setExpandedExercise] = useState(null);

  const levelColor = getLevelColor(workout.level);

  const checkCompleted = useCallback(async () => {
    const done = await loadTodayWorkouts();
    setCompleted(done.includes(workout.id));
  }, [workout.id]);

  useFocusEffect(useCallback(() => { checkCompleted(); }, [checkCompleted]));

  const handleStartWorkout = () => {
    Alert.alert(
      '🏋️ Start Workout',
      `Ready to crush "${workout.name}"?\n\n⏱ ${workout.duration} min  |  🔥 ~${workout.calories} cal`,
      [
        { text: 'Not Now', style: 'cancel' },
        {
          text: "Let's Go! 💪",
          onPress: async () => {
            await logWorkout(workout.id);
            setCompleted(true);
            Alert.alert(
              '✅ Workout Logged!',
              `"${workout.name}" has been marked as complete for today. Great work!`,
              [{ text: 'Awesome!', onPress: () => navigation.goBack() }]
            );
          },
        },
      ]
    );
  };

  const toggleExpand = (exerciseId) => {
    setExpandedExercise((prev) => (prev === exerciseId ? null : exerciseId));
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Hero Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View style={[styles.levelBadge, { backgroundColor: levelColor + '25', borderColor: levelColor }]}>
              <Text style={[styles.levelText, { color: levelColor }]}>
                {workout.level.charAt(0).toUpperCase() + workout.level.slice(1)}
              </Text>
            </View>
            <View style={[
              styles.typeBadge,
              { backgroundColor: workout.type === 'gym' ? '#9C27B020' : '#4CAF5020' },
            ]}>
              <Text style={[
                styles.typeText,
                { color: workout.type === 'gym' ? '#9C27B0' : '#4CAF50' },
              ]}>
                {workout.type === 'gym' ? '🏋️ Gym' : '🏠 Home'}
              </Text>
            </View>
          </View>
          <Text style={styles.heroName}>{workout.name}</Text>
          <Text style={styles.heroDesc}>{workout.description}</Text>

          <View style={styles.statsRow}>
            <StatBox icon="⏱" value={`${workout.duration}`} unit="min" />
            <View style={styles.statDivider} />
            <StatBox icon="🔥" value={`~${workout.calories}`} unit="cal" />
            <View style={styles.statDivider} />
            <StatBox icon="💪" value={`${workout.exercises.length}`} unit="exercises" />
          </View>

          {completed && (
            <View style={styles.completedBanner}>
              <Text style={styles.completedBannerText}>✅ Completed today!</Text>
            </View>
          )}
        </View>

        {/* Exercise List */}
        <Text style={styles.sectionTitle}>Exercises</Text>

        {workout.exercises.map((exercise, index) => (
          <ExerciseCard
            key={exercise.id}
            exercise={exercise}
            index={index}
            expanded={expandedExercise === exercise.id}
            onToggle={() => toggleExpand(exercise.id)}
          />
        ))}

        {/* Tips */}
        <View style={styles.tipsCard}>
          <Text style={styles.tipsTitle}>💡 Tips for this workout</Text>
          <Text style={styles.tipText}>• Warm up for 5 minutes before starting.</Text>
          <Text style={styles.tipText}>• Rest between sets as indicated per exercise.</Text>
          <Text style={styles.tipText}>• Focus on form over speed — quality reps matter.</Text>
          <Text style={styles.tipText}>• Hydrate before, during and after your workout.</Text>
          {workout.type === 'gym' && (
            <Text style={styles.tipText}>• Ask a trainer if unsure about equipment setup.</Text>
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Sticky Start Button */}
      <View style={styles.startButtonWrapper}>
        <TouchableOpacity
          style={[styles.startBtn, completed && styles.startBtnCompleted]}
          onPress={handleStartWorkout}
          activeOpacity={0.8}
        >
          <Text style={styles.startBtnText}>
            {completed ? '✅ Log Again' : '🚀 Start Workout'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

// ─── Exercise Card Component ───
const ExerciseCard = ({ exercise, index, expanded, onToggle }) => (
  <TouchableOpacity
    style={[styles.exerciseCard, expanded && styles.exerciseCardExpanded]}
    onPress={onToggle}
    activeOpacity={0.8}
  >
    <View style={styles.exerciseHeader}>
      <View style={styles.exerciseNumberCircle}>
        <Text style={styles.exerciseNumber}>{index + 1}</Text>
      </View>
      <View style={styles.exerciseInfo}>
        <Text style={styles.exerciseName}>{exercise.name}</Text>
        <Text style={styles.exerciseMuscle}>{exercise.muscle}</Text>
      </View>
      <Text style={styles.expandIcon}>{expanded ? '▲' : '▼'}</Text>
    </View>

    <View style={styles.exerciseStats}>
      <ExerciseStat label="Sets" value={exercise.sets} />
      <ExerciseStat
        label={exercise.duration ? 'Hold' : 'Reps'}
        value={exercise.duration ? `${exercise.duration}s` : exercise.reps}
      />
      <ExerciseStat label="Rest" value={`${exercise.rest}s`} />
      {exercise.weight && <ExerciseStat label="Weight" value={exercise.weight} />}
    </View>

    {expanded && (
      <View style={styles.exerciseInstructions}>
        <Text style={styles.instructionsTitle}>📋 Instructions</Text>
        <Text style={styles.instructionsText}>{exercise.instructions}</Text>
      </View>
    )}
  </TouchableOpacity>
);

const ExerciseStat = ({ label, value }) => (
  <View style={styles.exerciseStatBox}>
    <Text style={styles.exerciseStatValue}>{value}</Text>
    <Text style={styles.exerciseStatLabel}>{label}</Text>
  </View>
);

const StatBox = ({ icon, value, unit }) => (
  <View style={styles.statBox}>
    <Text style={styles.statIcon}>{icon}</Text>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statUnit}>{unit}</Text>
  </View>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 30 },

  // Hero Card
  heroCard: {
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.border,
  },
  heroTop: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  levelBadge: {
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 1,
  },
  levelText: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  typeBadge: {
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  typeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  heroName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
  },
  heroDesc: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: colors.cardAlt,
    borderRadius: 12,
    padding: 14,
  },
  statBox: { alignItems: 'center' },
  statIcon: { fontSize: 18, marginBottom: 4 },
  statValue: { fontSize: 20, fontWeight: 'bold', color: colors.text },
  statUnit: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
  statDivider: {
    width: 1,
    backgroundColor: colors.border,
    marginVertical: 4,
  },
  completedBanner: {
    backgroundColor: colors.success + '20',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    marginTop: 14,
    borderWidth: 1,
    borderColor: colors.success + '40',
  },
  completedBannerText: {
    color: colors.success,
    fontWeight: '700',
    fontSize: 14,
  },

  // Section
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 12,
  },

  // Exercise Card
  exerciseCard: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  exerciseCardExpanded: {
    borderColor: colors.accent + '50',
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  exerciseNumberCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exerciseNumber: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  exerciseInfo: { flex: 1 },
  exerciseName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  exerciseMuscle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  expandIcon: {
    fontSize: 11,
    color: colors.textMuted,
  },
  exerciseStats: {
    flexDirection: 'row',
    gap: 8,
  },
  exerciseStatBox: {
    flex: 1,
    backgroundColor: colors.cardAlt,
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
  },
  exerciseStatValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.accent,
  },
  exerciseStatLabel: {
    fontSize: 10,
    color: colors.textSecondary,
    marginTop: 2,
  },
  exerciseInstructions: {
    marginTop: 12,
    backgroundColor: colors.cardAlt,
    borderRadius: 10,
    padding: 12,
  },
  instructionsTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 6,
  },
  instructionsText: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
  },

  // Tips Card
  tipsCard: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 16,
    marginTop: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tipsTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 10,
  },
  tipText: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 22,
  },

  // Start Button
  startButtonWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.background,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  startBtn: {
    backgroundColor: colors.accent,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  startBtnCompleted: {
    backgroundColor: colors.success,
  },
  startBtnText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
  },
});

export default WorkoutDetailScreen;
