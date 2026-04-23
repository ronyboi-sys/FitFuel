import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  USER_PROFILE: 'fitfuel_user_profile',
  ONBOARDING_DONE: 'fitfuel_onboarding_done',
  DAILY_LOG: 'fitfuel_daily_log',
  MEALS: 'fitfuel_meals',
  WEIGHT_LOG: 'fitfuel_weight_log',
  MEASUREMENTS: 'fitfuel_measurements',
  WATER_LOG: 'fitfuel_water_log',
  STEPS_LOG: 'fitfuel_steps_log',
  SETTINGS: 'fitfuel_settings',
  WORKOUT_LOG: 'fitfuel_workout_log',
};

// Generic helpers
export const saveData = async (key, value) => {
  try {
    const json = JSON.stringify(value);
    await AsyncStorage.setItem(key, json);
    return true;
  } catch (e) {
    console.error('Storage save error:', e);
    return false;
  }
};

export const loadData = async (key, defaultValue = null) => {
  try {
    const json = await AsyncStorage.getItem(key);
    if (json === null) return defaultValue;
    return JSON.parse(json);
  } catch (e) {
    console.error('Storage load error:', e);
    return defaultValue;
  }
};

export const removeData = async (key) => {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (e) {
    console.error('Storage remove error:', e);
    return false;
  }
};

// User Profile
export const saveUserProfile = (profile) => saveData(KEYS.USER_PROFILE, profile);
export const loadUserProfile = () => loadData(KEYS.USER_PROFILE, null);

// Onboarding
export const setOnboardingDone = () => saveData(KEYS.ONBOARDING_DONE, true);
export const isOnboardingDone = () => loadData(KEYS.ONBOARDING_DONE, false);

// Today's key
export const getTodayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// Meals
export const saveMeals = async (meals) => {
  const today = getTodayKey();
  const allMeals = await loadData(KEYS.MEALS, {});
  allMeals[today] = meals;
  return saveData(KEYS.MEALS, allMeals);
};

export const loadTodayMeals = async () => {
  const today = getTodayKey();
  const allMeals = await loadData(KEYS.MEALS, {});
  return allMeals[today] || [];
};

export const loadMealsByDate = async (dateKey) => {
  const allMeals = await loadData(KEYS.MEALS, {});
  return allMeals[dateKey] || [];
};

// Water Log
export const saveWaterLog = async (glasses) => {
  const today = getTodayKey();
  const allWater = await loadData(KEYS.WATER_LOG, {});
  allWater[today] = glasses;
  return saveData(KEYS.WATER_LOG, allWater);
};

export const loadTodayWater = async () => {
  const today = getTodayKey();
  const allWater = await loadData(KEYS.WATER_LOG, {});
  return allWater[today] || 0;
};

// Steps Log
export const saveStepsLog = async (steps) => {
  const today = getTodayKey();
  const allSteps = await loadData(KEYS.STEPS_LOG, {});
  allSteps[today] = steps;
  return saveData(KEYS.STEPS_LOG, allSteps);
};

export const loadTodaySteps = async () => {
  const today = getTodayKey();
  const allSteps = await loadData(KEYS.STEPS_LOG, {});
  return allSteps[today] || 0;
};

// Weight Log
export const addWeightEntry = async (entry) => {
  const log = await loadData(KEYS.WEIGHT_LOG, []);
  log.push({ ...entry, date: getTodayKey(), timestamp: Date.now() });
  return saveData(KEYS.WEIGHT_LOG, log);
};

export const loadWeightLog = () => loadData(KEYS.WEIGHT_LOG, []);

// Measurements
export const addMeasurementEntry = async (entry) => {
  const log = await loadData(KEYS.MEASUREMENTS, []);
  log.push({ ...entry, date: getTodayKey(), timestamp: Date.now() });
  return saveData(KEYS.MEASUREMENTS, log);
};

export const loadMeasurements = () => loadData(KEYS.MEASUREMENTS, []);

// Workout Log
export const logWorkout = async (workoutId) => {
  const today = getTodayKey();
  const log = await loadData(KEYS.WORKOUT_LOG, {});
  if (!log[today]) log[today] = [];
  if (!log[today].includes(workoutId)) {
    log[today].push(workoutId);
  }
  return saveData(KEYS.WORKOUT_LOG, log);
};

export const loadTodayWorkouts = async () => {
  const today = getTodayKey();
  const log = await loadData(KEYS.WORKOUT_LOG, {});
  return log[today] || [];
};

// Settings
export const saveSettings = (settings) => saveData(KEYS.SETTINGS, settings);
export const loadSettings = () => loadData(KEYS.SETTINGS, {
  waterGoal: 8,
  stepsGoal: 10000,
  calorieGoal: 2000,
  waterReminders: true,
  workoutReminders: true,
  reminderTime: '08:00',
});

// Clear all data
export const clearAllData = async () => {
  try {
    await AsyncStorage.multiRemove(Object.values(KEYS));
    return true;
  } catch (e) {
    console.error('Clear all error:', e);
    return false;
  }
};
