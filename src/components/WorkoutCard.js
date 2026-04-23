import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import colors from '../theme/colors';
import { getLevelColor } from '../data/workouts';

/**
 * WorkoutCard — card for a workout plan
 *
 * Props:
 *   workout    workout plan object
 *   onPress    callback
 *   completed  boolean (optional)
 */
const WorkoutCard = ({ workout, onPress, completed = false }) => {
  const levelColor = getLevelColor(workout.level);

  return (
    <TouchableOpacity
      style={[styles.card, completed && styles.cardCompleted]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {/* Header row */}
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.name}>{workout.name}</Text>
          {completed && <Text style={styles.checkMark}>✓</Text>}
        </View>
        <View style={[styles.levelBadge, { backgroundColor: levelColor + '30', borderColor: levelColor }]}>
          <Text style={[styles.levelText, { color: levelColor }]}>
            {workout.level.charAt(0).toUpperCase() + workout.level.slice(1)}
          </Text>
        </View>
      </View>

      {/* Description */}
      <Text style={styles.description} numberOfLines={2}>
        {workout.description}
      </Text>

      {/* Stats row */}
      <View style={styles.stats}>
        <Stat icon="⏱" value={`${workout.duration} min`} />
        <Stat icon="🔥" value={`~${workout.calories} cal`} />
        <Stat icon="💪" value={`${workout.exercises.length} exercises`} />
        <View style={[styles.typeBadge, { backgroundColor: workout.type === 'gym' ? '#9C27B020' : '#4CAF5020' }]}>
          <Text style={[styles.typeText, { color: workout.type === 'gym' ? '#9C27B0' : '#4CAF50' }]}>
            {workout.type === 'gym' ? '🏋️ Gym' : '🏠 Home'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const Stat = ({ icon, value }) => (
  <View style={styles.stat}>
    <Text style={styles.statIcon}>{icon}</Text>
    <Text style={styles.statText}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardCompleted: {
    borderColor: colors.accent + '60',
    backgroundColor: colors.accent + '08',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  name: {
    fontSize: 17,
    fontWeight: 'bold',
    color: colors.text,
    flex: 1,
  },
  checkMark: {
    fontSize: 18,
    color: colors.accent,
    fontWeight: 'bold',
  },
  levelBadge: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderWidth: 1,
    marginLeft: 8,
  },
  levelText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  description: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
    marginBottom: 12,
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statIcon: {
    fontSize: 13,
  },
  statText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  typeBadge: {
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginLeft: 'auto',
  },
  typeText: {
    fontSize: 11,
    fontWeight: '600',
  },
});

export default WorkoutCard;
