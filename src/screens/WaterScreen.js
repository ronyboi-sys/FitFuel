import React, { useState, useCallback, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, SafeAreaView,
  TouchableOpacity, Alert, Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as Notifications from 'expo-notifications';
import colors from '../theme/colors';
import ProgressRing from '../components/ProgressRing';
import { loadTodayWater, saveWaterLog, loadSettings } from '../utils/storage';
import { waterProgress, glassToMl } from '../utils/calculations';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const GLASS_SIZES = [
  { label: '½ glass', amount: 0.5, emoji: '🥤' },
  { label: '1 glass', amount: 1, emoji: '🥛' },
  { label: '2 glasses', amount: 2, emoji: '💧' },
];

const WaterScreen = () => {
  const [glasses, setGlasses] = useState(0);
  const [settings, setSettings] = useState(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [scheduledNotif, setScheduledNotif] = useState(null);

  const load = useCallback(async () => {
    const [w, s] = await Promise.all([loadTodayWater(), loadSettings()]);
    setGlasses(w);
    setSettings(s);
    checkNotificationStatus();
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const checkNotificationStatus = async () => {
    try {
      const scheduled = await Notifications.getAllScheduledNotificationsAsync();
      const waterNotifs = scheduled.filter((n) =>
        n.content?.data?.type === 'water_reminder'
      );
      setNotificationsEnabled(waterNotifs.length > 0);
      if (waterNotifs.length > 0) setScheduledNotif(waterNotifs[0].identifier);
    } catch (e) {
      // Notifications may not be available in all environments
    }
  };

  const requestPermissions = async () => {
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      return status === 'granted';
    } catch (e) {
      return false;
    }
  };

  const scheduleWaterReminders = async () => {
    const granted = await requestPermissions();
    if (!granted) {
      Alert.alert(
        'Permission Required',
        'Please allow notifications to receive water reminders.',
        [{ text: 'OK' }]
      );
      return;
    }

    try {
      // Cancel any existing water reminders
      if (scheduledNotif) {
        await Notifications.cancelScheduledNotificationAsync(scheduledNotif);
      }

      // Schedule repeating reminder every 2 hours
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: '💧 Hydration Reminder',
          body: "Don't forget to drink water! Stay hydrated for better performance.",
          data: { type: 'water_reminder' },
          sound: true,
        },
        trigger: {
          seconds: 2 * 60 * 60, // 2 hours
          repeats: true,
        },
      });

      setScheduledNotif(id);
      setNotificationsEnabled(true);
      Alert.alert('✅ Reminders Set!', 'You will be reminded to drink water every 2 hours.');
    } catch (e) {
      Alert.alert('Error', 'Could not schedule reminders. Please try again.');
    }
  };

  const cancelWaterReminders = async () => {
    try {
      if (scheduledNotif) {
        await Notifications.cancelScheduledNotificationAsync(scheduledNotif);
        setScheduledNotif(null);
      } else {
        // Cancel all water type notifications
        const scheduled = await Notifications.getAllScheduledNotificationsAsync();
        for (const n of scheduled) {
          if (n.content?.data?.type === 'water_reminder') {
            await Notifications.cancelScheduledNotificationAsync(n.identifier);
          }
        }
      }
      setNotificationsEnabled(false);
      Alert.alert('Reminders Off', 'Water reminders have been disabled.');
    } catch (e) {
      setNotificationsEnabled(false);
    }
  };

  const toggleReminders = () => {
    if (notificationsEnabled) {
      Alert.alert(
        'Turn Off Reminders?',
        'Stop receiving water intake reminders?',
        [
          { text: 'Keep On', style: 'cancel' },
          { text: 'Turn Off', style: 'destructive', onPress: cancelWaterReminders },
        ]
      );
    } else {
      scheduleWaterReminders();
    }
  };

  const handleAddWater = async (amount) => {
    const waterGoal = settings?.waterGoal || 8;
    const newGlasses = Math.min(glasses + amount, waterGoal + 4); // allow slight over
    setGlasses(newGlasses);
    await saveWaterLog(newGlasses);

    if (newGlasses >= waterGoal && glasses < waterGoal) {
      // Send immediate congratulation notification
      try {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: '🎉 Goal Reached!',
            body: `Amazing! You've hit your water goal of ${waterGoal} glasses today!`,
            data: { type: 'water_goal' },
          },
          trigger: null, // immediate
        });
      } catch (e) { /* silent */ }
      Alert.alert('🎉 Goal Reached!', `You've hit your daily water goal of ${waterGoal} glasses!`);
    }
  };

  const handleRemoveGlass = async () => {
    if (glasses <= 0) return;
    const newGlasses = Math.max(glasses - 1, 0);
    setGlasses(newGlasses);
    await saveWaterLog(newGlasses);
  };

  const handleResetDay = () => {
    Alert.alert('Reset Water?', 'This will reset today\'s water intake to 0.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: async () => {
          setGlasses(0);
          await saveWaterLog(0);
        },
      },
    ]);
  };

  const waterGoal = settings?.waterGoal || 8;
  const progress = waterProgress(glasses, waterGoal);
  const totalMl = glassToMl(glasses);
  const pct = Math.min(Math.round((glasses / waterGoal) * 100), 100);

  const getProgressColor = () => {
    if (pct >= 100) return colors.success;
    if (pct >= 60) return colors.info;
    if (pct >= 30) return colors.warning;
    return colors.danger;
  };

  const getMotivationText = () => {
    if (pct >= 100) return '🎉 Daily goal complete!';
    if (pct >= 75) return '💪 Almost there!';
    if (pct >= 50) return '👍 Halfway done!';
    if (pct >= 25) return '🌊 Keep it up!';
    return '💧 Stay hydrated!';
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Progress Ring */}
        <View style={styles.ringContainer}>
          <ProgressRing
            progress={progress}
            size={160}
            strokeWidth={14}
            color={getProgressColor()}
            label={`${glasses}`}
            subLabel={`/ ${waterGoal} 💧`}
          />
          <Text style={[styles.motivText, { color: getProgressColor() }]}>
            {getMotivationText()}
          </Text>
          <Text style={styles.mlText}>{totalMl} ml consumed</Text>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <StatCard label="Consumed" value={`${glasses}`} unit="glasses" color={colors.info} />
          <StatCard label="Remaining" value={`${Math.max(waterGoal - glasses, 0)}`} unit="glasses" color={colors.warning} />
          <StatCard label="Total ml" value={`${totalMl}`} unit="ml" color={colors.accent} />
        </View>

        {/* Add Water Buttons */}
        <Text style={styles.sectionTitle}>Add Water</Text>
        <View style={styles.addRow}>
          {GLASS_SIZES.map((g) => (
            <TouchableOpacity
              key={g.label}
              style={styles.glassBtn}
              onPress={() => handleAddWater(g.amount)}
              activeOpacity={0.8}
            >
              <Text style={styles.glassEmoji}>{g.emoji}</Text>
              <Text style={styles.glassLabel}>{g.label}</Text>
              <Text style={styles.glassAmount}>{glassToMl(g.amount)} ml</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Visual glasses row */}
        <View style={styles.glassesVisual}>
          {Array.from({ length: waterGoal }, (_, i) => (
            <View
              key={i}
              style={[
                styles.glassDot,
                i < glasses ? styles.glassDotFilled : styles.glassDotEmpty,
              ]}
            >
              <Text style={{ fontSize: 14 }}>{i < glasses ? '💧' : '○'}</Text>
            </View>
          ))}
        </View>

        {/* Progress Bar */}
        <View style={styles.progressBarBg}>
          <View style={[
            styles.progressBarFill,
            { width: `${pct}%`, backgroundColor: getProgressColor() },
          ]} />
        </View>
        <Text style={styles.progressBarLabel}>{pct}% of {waterGoal} glasses goal</Text>

        {/* Actions */}
        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.actionBtn} onPress={handleRemoveGlass} activeOpacity={0.8}>
            <Text style={styles.actionBtnText}>− Remove</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.reminderBtn, notificationsEnabled && styles.reminderBtnActive]}
            onPress={toggleReminders}
            activeOpacity={0.8}
          >
            <Text style={[styles.reminderBtnText, notificationsEnabled && styles.reminderBtnTextActive]}>
              {notificationsEnabled ? '🔔 Reminders On' : '🔕 Set Reminder'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Reminder info */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>💡 Hydration Tips</Text>
          <Text style={styles.infoText}>• Drink a glass first thing in the morning.</Text>
          <Text style={styles.infoText}>• Set reminders every 1–2 hours during the day.</Text>
          <Text style={styles.infoText}>• 250ml per glass is the standard measurement.</Text>
          <Text style={styles.infoText}>• Increase intake on workout days or hot weather.</Text>
          <Text style={styles.infoText}>• Aim for 8 glasses (2L) minimum daily.</Text>
        </View>

        <TouchableOpacity style={styles.resetBtn} onPress={handleResetDay}>
          <Text style={styles.resetBtnText}>Reset Today</Text>
        </TouchableOpacity>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const StatCard = ({ label, value, unit, color }) => (
  <View style={styles.statCard}>
    <Text style={[styles.statValue, { color }]}>{value}</Text>
    <Text style={styles.statUnit}>{unit}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 30 },

  ringContainer: {
    alignItems: 'center',
    marginBottom: 24,
    paddingVertical: 10,
  },
  motivText: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 14,
  },
  mlText: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 4,
  },

  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  statCard: {
    flex: 1, backgroundColor: colors.card, borderRadius: 14,
    padding: 12, alignItems: 'center', borderWidth: 1, borderColor: colors.border,
  },
  statValue: { fontSize: 20, fontWeight: 'bold' },
  statUnit: { fontSize: 10, color: colors.textMuted, marginTop: 2 },
  statLabel: { fontSize: 11, color: colors.textSecondary, marginTop: 4 },

  sectionTitle: { fontSize: 17, fontWeight: 'bold', color: colors.text, marginBottom: 12 },

  addRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  glassBtn: {
    flex: 1, backgroundColor: colors.card, borderRadius: 14,
    padding: 14, alignItems: 'center', borderWidth: 1, borderColor: colors.border,
  },
  glassEmoji: { fontSize: 28, marginBottom: 4 },
  glassLabel: { fontSize: 12, color: colors.text, fontWeight: '600' },
  glassAmount: { fontSize: 10, color: colors.textSecondary, marginTop: 2 },

  glassesVisual: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 16,
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  glassDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glassDotFilled: { backgroundColor: colors.info + '30' },
  glassDotEmpty: { backgroundColor: colors.border + '30' },

  progressBarBg: {
    height: 10, backgroundColor: colors.border, borderRadius: 5,
    overflow: 'hidden', marginBottom: 6,
  },
  progressBarFill: { height: '100%', borderRadius: 5 },
  progressBarLabel: {
    fontSize: 12, color: colors.textSecondary, textAlign: 'right', marginBottom: 20,
  },

  actionsRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  actionBtn: {
    flex: 1, backgroundColor: colors.card, borderRadius: 14,
    paddingVertical: 14, alignItems: 'center',
    borderWidth: 1, borderColor: colors.border,
  },
  actionBtnText: { color: colors.text, fontWeight: '600', fontSize: 14 },
  reminderBtn: {
    flex: 2, backgroundColor: colors.card, borderRadius: 14,
    paddingVertical: 14, alignItems: 'center',
    borderWidth: 1, borderColor: colors.border,
  },
  reminderBtnActive: {
    backgroundColor: colors.info + '20',
    borderColor: colors.info,
  },
  reminderBtnText: { color: colors.textSecondary, fontWeight: '600', fontSize: 14 },
  reminderBtnTextActive: { color: colors.info },

  infoCard: {
    backgroundColor: colors.card, borderRadius: 14, padding: 16,
    marginBottom: 16, borderWidth: 1, borderColor: colors.border,
  },
  infoTitle: { fontSize: 14, fontWeight: '700', color: colors.text, marginBottom: 10 },
  infoText: { fontSize: 13, color: colors.textSecondary, lineHeight: 22 },

  resetBtn: {
    backgroundColor: colors.card, borderRadius: 14, paddingVertical: 12,
    alignItems: 'center', borderWidth: 1, borderColor: colors.border,
  },
  resetBtnText: { color: colors.danger, fontWeight: '600', fontSize: 14 },
});

export default WaterScreen;
