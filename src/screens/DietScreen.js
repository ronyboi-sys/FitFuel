import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, SafeAreaView,
  TouchableOpacity, TextInput, Modal, KeyboardAvoidingView,
  Platform, Alert, RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import colors from '../theme/colors';
import MealCard from '../components/MealCard';
import MacroBar from '../components/MacroBar';
import {
  loadTodayMeals, saveMeals, loadSettings,
} from '../utils/storage';
import { calcMealTotals } from '../utils/calculations';

const QUICK_FOODS = [
  { name: 'Chicken Breast (100g)', calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { name: 'Brown Rice (100g)', calories: 112, protein: 2.6, carbs: 23.5, fat: 0.9 },
  { name: 'Whole Egg', calories: 78, protein: 6, carbs: 0.6, fat: 5.3 },
  { name: 'Banana', calories: 89, protein: 1.1, carbs: 23, fat: 0.3 },
  { name: 'Oats (100g)', calories: 389, protein: 17, carbs: 66, fat: 7 },
  { name: 'Almonds (30g)', calories: 174, protein: 6, carbs: 6, fat: 15 },
  { name: 'Greek Yogurt (200g)', calories: 130, protein: 22, carbs: 7, fat: 0.7 },
  { name: 'Whey Protein (1 scoop)', calories: 120, protein: 24, carbs: 3, fat: 1.5 },
];

const DEFAULT_FORM = { name: '', calories: '', protein: '', carbs: '', fat: '' };

const DietScreen = () => {
  const [meals, setMeals] = useState([]);
  const [settings, setSettings] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [refreshing, setRefreshing] = useState(false);
  const [showQuick, setShowQuick] = useState(false);

  const load = useCallback(async () => {
    const [m, s] = await Promise.all([loadTodayMeals(), loadSettings()]);
    setMeals(m);
    setSettings(s);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const updateForm = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const handleAddMeal = async () => {
    if (!form.name.trim()) {
      Alert.alert('Missing Info', 'Please enter a meal name.'); return;
    }
    if (!form.calories || isNaN(form.calories)) {
      Alert.alert('Invalid Input', 'Please enter valid calories.'); return;
    }
    const now = new Date();
    const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const newMeal = {
      id: Date.now().toString(),
      name: form.name.trim(),
      calories: parseFloat(form.calories) || 0,
      protein: parseFloat(form.protein) || 0,
      carbs: parseFloat(form.carbs) || 0,
      fat: parseFloat(form.fat) || 0,
      time,
    };
    const updated = [...meals, newMeal];
    setMeals(updated);
    await saveMeals(updated);
    setForm(DEFAULT_FORM);
    setShowModal(false);
  };

  const handleDelete = async (mealId) => {
    Alert.alert('Delete Meal', 'Remove this meal from today\'s log?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const updated = meals.filter((m) => m.id !== mealId);
          setMeals(updated);
          await saveMeals(updated);
        },
      },
    ]);
  };

  const handleQuickAdd = async (food) => {
    const now = new Date();
    const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const newMeal = { id: Date.now().toString(), ...food, time };
    const updated = [...meals, newMeal];
    setMeals(updated);
    await saveMeals(updated);
    setShowQuick(false);
  };

  const totals = calcMealTotals(meals);
  const calorieGoal = settings?.calorieGoal || 2000;
  const macroTargets = settings?.macros;
  const calPct = Math.min(Math.round((totals.calories / calorieGoal) * 100), 100);
  const remaining = Math.max(calorieGoal - totals.calories, 0);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Diet 🥗</Text>
          <Text style={styles.dateText}>{new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</Text>
        </View>

        {/* Calorie Summary Card */}
        <View style={styles.calorieCard}>
          <View style={styles.calRow}>
            <View style={styles.calStat}>
              <Text style={styles.calStatValue}>{calorieGoal}</Text>
              <Text style={styles.calStatLabel}>Goal</Text>
            </View>
            <View style={styles.calMain}>
              <Text style={styles.calConsumed}>{Math.round(totals.calories)}</Text>
              <Text style={styles.calConsumedLabel}>kcal eaten</Text>
            </View>
            <View style={styles.calStat}>
              <Text style={[styles.calStatValue, { color: remaining > 0 ? colors.success : colors.danger }]}>
                {remaining}
              </Text>
              <Text style={styles.calStatLabel}>Left</Text>
            </View>
          </View>
          <View style={styles.calBarBg}>
            <View style={[styles.calBarFill, {
              width: `${calPct}%`,
              backgroundColor: calPct >= 100 ? colors.danger : colors.accent,
            }]} />
          </View>
          <Text style={styles.calPctText}>{calPct}% of daily goal</Text>
        </View>

        {/* Macro Bar */}
        <View style={styles.macroCard}>
          <Text style={styles.macroTitle}>Macro Breakdown</Text>
          <MacroBar
            protein={totals.protein}
            carbs={totals.carbs}
            fat={totals.fat}
            targets={macroTargets}
            showLabels
          />
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => setShowModal(true)}
            activeOpacity={0.8}
          >
            <Text style={styles.addBtnText}>+ Log Meal</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickBtn}
            onPress={() => setShowQuick(true)}
            activeOpacity={0.8}
          >
            <Text style={styles.quickBtnText}>⚡ Quick Add</Text>
          </TouchableOpacity>
        </View>

        {/* Meal List */}
        <Text style={styles.sectionTitle}>
          Today's Meals ({meals.length})
        </Text>

        {meals.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🍽️</Text>
            <Text style={styles.emptyText}>No meals logged yet today.</Text>
            <Text style={styles.emptySubText}>Tap "Log Meal" to add your first meal.</Text>
          </View>
        ) : (
          meals.map((meal) => (
            <MealCard key={meal.id} meal={meal} onDelete={handleDelete} />
          ))
        )}

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* Add Meal Modal */}
      <Modal visible={showModal} animationType="slide" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Log a Meal</Text>
              <TouchableOpacity onPress={() => { setShowModal(false); setForm(DEFAULT_FORM); }}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView keyboardShouldPersistTaps="handled">
              <InputField
                label="Meal Name *"
                placeholder="e.g. Chicken Rice Bowl"
                value={form.name}
                onChangeText={(v) => updateForm('name', v)}
                autoFocus
              />
              <InputField
                label="Calories (kcal) *"
                placeholder="e.g. 450"
                value={form.calories}
                onChangeText={(v) => updateForm('calories', v)}
                keyboardType="decimal-pad"
              />
              <View style={styles.rowInputs}>
                <View style={{ flex: 1 }}>
                  <InputField
                    label="Protein (g)"
                    placeholder="0"
                    value={form.protein}
                    onChangeText={(v) => updateForm('protein', v)}
                    keyboardType="decimal-pad"
                  />
                </View>
                <View style={{ width: 10 }} />
                <View style={{ flex: 1 }}>
                  <InputField
                    label="Carbs (g)"
                    placeholder="0"
                    value={form.carbs}
                    onChangeText={(v) => updateForm('carbs', v)}
                    keyboardType="decimal-pad"
                  />
                </View>
                <View style={{ width: 10 }} />
                <View style={{ flex: 1 }}>
                  <InputField
                    label="Fat (g)"
                    placeholder="0"
                    value={form.fat}
                    onChangeText={(v) => updateForm('fat', v)}
                    keyboardType="decimal-pad"
                  />
                </View>
              </View>

              <TouchableOpacity style={styles.submitBtn} onPress={handleAddMeal} activeOpacity={0.8}>
                <Text style={styles.submitBtnText}>Add Meal</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Quick Add Modal */}
      <Modal visible={showQuick} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>⚡ Quick Add</Text>
              <TouchableOpacity onPress={() => setShowQuick(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView>
              {QUICK_FOODS.map((food, i) => (
                <TouchableOpacity
                  key={i}
                  style={styles.quickFoodItem}
                  onPress={() => handleQuickAdd(food)}
                  activeOpacity={0.8}
                >
                  <View style={styles.quickFoodLeft}>
                    <Text style={styles.quickFoodName}>{food.name}</Text>
                    <Text style={styles.quickFoodMacros}>
                      P {food.protein}g  |  C {food.carbs}g  |  F {food.fat}g
                    </Text>
                  </View>
                  <Text style={styles.quickFoodCal}>{food.calories} kcal</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const InputField = ({ label, placeholder, value, onChangeText, keyboardType, autoFocus }) => (
  <View style={styles.inputGroup}>
    <Text style={styles.inputLabel}>{label}</Text>
    <TextInput
      style={styles.input}
      placeholder={placeholder}
      placeholderTextColor={colors.textMuted}
      value={value}
      onChangeText={onChangeText}
      keyboardType={keyboardType}
      autoFocus={autoFocus}
    />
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
  title: { fontSize: 28, fontWeight: 'bold', color: colors.text },
  dateText: { fontSize: 13, color: colors.textSecondary },

  // Calorie Card
  calorieCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  calRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  calStat: { alignItems: 'center' },
  calStatValue: { fontSize: 20, fontWeight: 'bold', color: colors.text },
  calStatLabel: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
  calMain: { alignItems: 'center' },
  calConsumed: { fontSize: 36, fontWeight: 'bold', color: colors.accent },
  calConsumedLabel: { fontSize: 12, color: colors.textSecondary },
  calBarBg: {
    height: 8, backgroundColor: colors.border, borderRadius: 4, overflow: 'hidden', marginBottom: 6,
  },
  calBarFill: { height: '100%', borderRadius: 4 },
  calPctText: { fontSize: 11, color: colors.textSecondary, textAlign: 'right' },

  // Macro Card
  macroCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  macroTitle: { fontSize: 15, fontWeight: '700', color: colors.text, marginBottom: 12 },

  // Actions
  actionsRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  addBtn: {
    flex: 1,
    backgroundColor: colors.accent,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  addBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  quickBtn: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickBtnText: { color: colors.text, fontWeight: '600', fontSize: 15 },

  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 12,
  },

  // Empty state
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16, color: colors.textSecondary },
  emptySubText: { fontSize: 13, color: colors.textMuted, marginTop: 6 },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
    maxHeight: '90%',
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: colors.text },
  modalClose: { fontSize: 18, color: colors.textSecondary, padding: 4 },
  rowInputs: { flexDirection: 'row' },
  inputGroup: { marginBottom: 14 },
  inputLabel: { fontSize: 13, color: colors.textSecondary, fontWeight: '600', marginBottom: 6 },
  input: {
    backgroundColor: colors.card,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
  },
  submitBtn: {
    backgroundColor: colors.accent,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 8,
  },
  submitBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },

  // Quick Foods
  quickFoodItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickFoodLeft: { flex: 1 },
  quickFoodName: { fontSize: 14, fontWeight: '600', color: colors.text },
  quickFoodMacros: { fontSize: 11, color: colors.textSecondary, marginTop: 3 },
  quickFoodCal: { fontSize: 15, fontWeight: 'bold', color: colors.accent, marginLeft: 12 },
});

export default DietScreen;
