import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import colors from '../theme/colors';

/**
 * MealCard — displays a single logged meal entry
 *
 * Props:
 *   meal     { id, name, calories, protein, carbs, fat, time }
 *   onDelete  callback(meal.id)
 */
const MealCard = ({ meal, onDelete }) => {
  return (
    <View style={styles.card}>
      <View style={styles.left}>
        <View style={styles.iconCircle}>
          <Text style={styles.iconText}>{getMealEmoji(meal.name)}</Text>
        </View>
      </View>
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{meal.name}</Text>
        <View style={styles.macros}>
          <MacroPill label="P" value={meal.protein} color={colors.protein} />
          <MacroPill label="C" value={meal.carbs} color={colors.carbs} />
          <MacroPill label="F" value={meal.fat} color={colors.fat} />
        </View>
        {meal.time && <Text style={styles.time}>{meal.time}</Text>}
      </View>
      <View style={styles.right}>
        <Text style={styles.calories}>{meal.calories}</Text>
        <Text style={styles.kcal}>kcal</Text>
        {onDelete && (
          <TouchableOpacity style={styles.deleteBtn} onPress={() => onDelete(meal.id)}>
            <Text style={styles.deleteText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const MacroPill = ({ label, value, color }) => (
  <View style={[styles.pill, { backgroundColor: color + '22' }]}>
    <Text style={[styles.pillText, { color }]}>
      {label} {Math.round(value)}g
    </Text>
  </View>
);

const getMealEmoji = (name = '') => {
  const n = name.toLowerCase();
  if (n.includes('egg') || n.includes('omelette')) return '🥚';
  if (n.includes('chicken') || n.includes('turkey')) return '🍗';
  if (n.includes('rice') || n.includes('grain')) return '🍚';
  if (n.includes('salad') || n.includes('vegetable') || n.includes('veggie')) return '🥗';
  if (n.includes('fish') || n.includes('salmon') || n.includes('tuna')) return '🐟';
  if (n.includes('bread') || n.includes('sandwich') || n.includes('toast')) return '🍞';
  if (n.includes('banana') || n.includes('fruit') || n.includes('apple')) return '🍎';
  if (n.includes('milk') || n.includes('yogurt') || n.includes('dairy')) return '🥛';
  if (n.includes('pasta') || n.includes('noodle')) return '🍝';
  if (n.includes('burger') || n.includes('beef') || n.includes('steak')) return '🥩';
  if (n.includes('shake') || n.includes('protein')) return '💪';
  if (n.includes('oat') || n.includes('cereal')) return '🥣';
  if (n.includes('nut') || n.includes('almond')) return '🥜';
  if (n.includes('coffee') || n.includes('tea')) return '☕';
  if (n.includes('water') || n.includes('juice')) return '🥤';
  return '🍽️';
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  left: {
    marginRight: 12,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 22,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 6,
  },
  macros: {
    flexDirection: 'row',
    gap: 6,
  },
  pill: {
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  pillText: {
    fontSize: 10,
    fontWeight: '600',
  },
  time: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 4,
  },
  right: {
    alignItems: 'flex-end',
    marginLeft: 10,
  },
  calories: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.accent,
  },
  kcal: {
    fontSize: 10,
    color: colors.textSecondary,
  },
  deleteBtn: {
    marginTop: 6,
    padding: 4,
  },
  deleteText: {
    fontSize: 12,
    color: colors.textMuted,
  },
});

export default MealCard;
