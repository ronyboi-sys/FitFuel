// BMI Calculation
export const calculateBMI = (weightKg, heightCm) => {
  if (!weightKg || !heightCm || heightCm === 0) return null;
  const heightM = heightCm / 100;
  return weightKg / (heightM * heightM);
};

export const getBMICategory = (bmi) => {
  if (bmi === null || bmi === undefined) return null;
  if (bmi < 18.5) return { label: 'Underweight', key: 'underweight', color: '#2196F3' };
  if (bmi < 25) return { label: 'Normal', key: 'normal', color: '#4CAF50' };
  if (bmi < 30) return { label: 'Overweight', key: 'overweight', color: '#FFC107' };
  return { label: 'Obese', key: 'obese', color: '#F44336' };
};

export const getBMIProgress = (bmi) => {
  // Returns 0-1 for visual bar (18.5 normal start, 40 max shown)
  if (!bmi) return 0;
  return Math.min(bmi / 40, 1);
};

// BMR + TDEE (Mifflin-St Jeor)
export const calculateBMR = (weightKg, heightCm, age, gender = 'male') => {
  if (!weightKg || !heightCm || !age) return 0;
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return gender === 'female' ? base - 161 : base + 5;
};

export const calculateTDEE = (bmr, activityLevel = 'moderate') => {
  const multipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    veryActive: 1.9,
  };
  return Math.round(bmr * (multipliers[activityLevel] || 1.55));
};

// Calorie goal based on fitness goal
export const getCalorieGoalFromTDEE = (tdee, goal) => {
  switch (goal) {
    case 'lose': return Math.round(tdee - 500);  // 500 cal deficit
    case 'build': return Math.round(tdee + 300); // 300 cal surplus
    case 'both': return tdee;                     // maintenance
    default: return tdee;
  }
};

// Macros breakdown (rough estimate based on goal)
export const getMacroTargets = (calories, goal) => {
  let proteinPct, carbsPct, fatPct;
  switch (goal) {
    case 'lose':
      proteinPct = 0.35; carbsPct = 0.35; fatPct = 0.30; break;
    case 'build':
      proteinPct = 0.30; carbsPct = 0.45; fatPct = 0.25; break;
    case 'both':
    default:
      proteinPct = 0.30; carbsPct = 0.40; fatPct = 0.30; break;
  }
  return {
    protein: Math.round((calories * proteinPct) / 4),  // 4 cal/g
    carbs: Math.round((calories * carbsPct) / 4),
    fat: Math.round((calories * fatPct) / 9),          // 9 cal/g
  };
};

// Totals from meal list
export const calcMealTotals = (meals) => {
  return meals.reduce(
    (acc, m) => ({
      calories: acc.calories + (m.calories || 0),
      protein: acc.protein + (m.protein || 0),
      carbs: acc.carbs + (m.carbs || 0),
      fat: acc.fat + (m.fat || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
};

// Water helpers
export const glassToMl = (glasses) => glasses * 250;
export const mlToGlasses = (ml) => ml / 250;
export const waterProgress = (glasses, goal) => Math.min(glasses / goal, 1);

// Steps helpers
export const stepsProgress = (steps, goal) => Math.min(steps / goal, 1);
export const stepsToKm = (steps) => ((steps * 0.762) / 1000).toFixed(2);
export const stepsToCal = (steps, weightKg = 70) =>
  Math.round((steps / 1000) * 0.035 * weightKg * weightKg);

// Weight change
export const getWeightChange = (log) => {
  if (!log || log.length < 2) return null;
  const sorted = [...log].sort((a, b) => a.timestamp - b.timestamp);
  const first = sorted[0].weight;
  const last = sorted[sorted.length - 1].weight;
  return +(last - first).toFixed(1);
};

// Format date
export const formatDate = (dateKey) => {
  if (!dateKey) return '';
  const [y, m, d] = dateKey.split('-');
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

// Percentage helper
export const pct = (value, total) => {
  if (!total) return 0;
  return Math.min(Math.round((value / total) * 100), 100);
};
