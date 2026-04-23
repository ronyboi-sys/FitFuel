import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, SafeAreaView,
  TouchableOpacity, TextInput, Alert, RefreshControl, Modal,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { LineChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';
import colors from '../theme/colors';
import {
  loadWeightLog, addWeightEntry, loadMeasurements, addMeasurementEntry,
} from '../utils/storage';
import { getWeightChange, formatDate } from '../utils/calculations';

const SCREEN_WIDTH = Dimensions.get('window').width;
const CHART_WIDTH = SCREEN_WIDTH - 40;

const MEASUREMENT_FIELDS = [
  { key: 'chest', label: 'Chest', unit: 'cm', emoji: '💪' },
  { key: 'waist', label: 'Waist', unit: 'cm', emoji: '📏' },
  { key: 'hips', label: 'Hips', unit: 'cm', emoji: '🔵' },
  { key: 'arms', label: 'Arms', unit: 'cm', emoji: '💪' },
  { key: 'thighs', label: 'Thighs', unit: 'cm', emoji: '🦵' },
];

const ProgressScreen = () => {
  const [weightLog, setWeightLog] = useState([]);
  const [measurements, setMeasurements] = useState([]);
  const [weightInput, setWeightInput] = useState('');
  const [showMeasureModal, setShowMeasureModal] = useState(false);
  const [measureForm, setMeasureForm] = useState({});
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('weight'); // 'weight' | 'measurements'

  const load = useCallback(async () => {
    const [wl, ms] = await Promise.all([loadWeightLog(), loadMeasurements()]);
    setWeightLog(wl);
    setMeasurements(ms);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const handleLogWeight = async () => {
    const val = parseFloat(weightInput);
    if (!weightInput || isNaN(val) || val < 20 || val > 400) {
      Alert.alert('Invalid Weight', 'Please enter a valid weight between 20–400 kg.');
      return;
    }
    await addWeightEntry({ weight: val });
    setWeightInput('');
    const updated = await loadWeightLog();
    setWeightLog(updated);
  };

  const handleLogMeasurements = async () => {
    const hasValues = MEASUREMENT_FIELDS.some((f) => measureForm[f.key]);
    if (!hasValues) {
      Alert.alert('Empty Entry', 'Please fill in at least one measurement.'); return;
    }
    const entry = {};
    MEASUREMENT_FIELDS.forEach((f) => {
      if (measureForm[f.key]) entry[f.key] = parseFloat(measureForm[f.key]) || 0;
    });
    await addMeasurementEntry(entry);
    setMeasureForm({});
    setShowMeasureModal(false);
    const updated = await loadMeasurements();
    setMeasurements(updated);
  };

  // Prepare chart data — last 10 entries
  const recentWeights = [...weightLog]
    .sort((a, b) => a.timestamp - b.timestamp)
    .slice(-10);

  const chartLabels = recentWeights.length > 0
    ? recentWeights.map((e) => {
        const parts = e.date.split('-');
        return `${parts[1]}/${parts[2]}`;
      })
    : ['–'];

  const chartData = recentWeights.length > 0
    ? recentWeights.map((e) => e.weight)
    : [0];

  const minWeight = recentWeights.length > 0
    ? Math.min(...chartData) - 2
    : 0;

  const weightChange = getWeightChange(weightLog);
  const latestWeight = recentWeights.length > 0
    ? recentWeights[recentWeights.length - 1].weight
    : null;

  const latestMeasurements = measurements.length > 0
    ? measurements[measurements.length - 1]
    : null;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
      >
        {/* Header */}
        <Text style={styles.title}>Progress 📈</Text>

        {/* Summary Cards */}
        <View style={styles.summaryRow}>
          <SummaryCard
            emoji="⚖️"
            label="Current Weight"
            value={latestWeight ? `${latestWeight} kg` : '–'}
            color={colors.accent}
          />
          <SummaryCard
            emoji={weightChange !== null ? (weightChange <= 0 ? '📉' : '📈') : '📊'}
            label="Total Change"
            value={weightChange !== null
              ? `${weightChange > 0 ? '+' : ''}${weightChange} kg`
              : '–'}
            color={weightChange !== null
              ? (weightChange <= 0 ? colors.success : colors.danger)
              : colors.textSecondary}
          />
          <SummaryCard
            emoji="📝"
            label="Entries"
            value={`${weightLog.length}`}
            color={colors.info}
          />
        </View>

        {/* Tab Switcher */}
        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'weight' && styles.tabBtnActive]}
            onPress={() => setActiveTab('weight')}
          >
            <Text style={[styles.tabBtnText, activeTab === 'weight' && styles.tabBtnTextActive]}>
              ⚖️ Weight
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'measurements' && styles.tabBtnActive]}
            onPress={() => setActiveTab('measurements')}
          >
            <Text style={[styles.tabBtnText, activeTab === 'measurements' && styles.tabBtnTextActive]}>
              📏 Measurements
            </Text>
          </TouchableOpacity>
        </View>

        {/* Weight Tab */}
        {activeTab === 'weight' && (
          <>
            {/* Log weight input */}
            <View style={styles.logCard}>
              <Text style={styles.logTitle}>Log Today's Weight</Text>
              <View style={styles.logRow}>
                <TextInput
                  style={styles.logInput}
                  placeholder="e.g. 78.5"
                  placeholderTextColor={colors.textMuted}
                  value={weightInput}
                  onChangeText={setWeightInput}
                  keyboardType="decimal-pad"
                />
                <Text style={styles.logUnit}>kg</Text>
                <TouchableOpacity style={styles.logBtn} onPress={handleLogWeight} activeOpacity={0.8}>
                  <Text style={styles.logBtnText}>Log</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Chart */}
            {recentWeights.length >= 2 ? (
              <View style={styles.chartCard}>
                <Text style={styles.chartTitle}>Weight Trend (last {recentWeights.length} entries)</Text>
                <LineChart
                  data={{
                    labels: chartLabels,
                    datasets: [{ data: chartData, strokeWidth: 2 }],
                  }}
                  width={CHART_WIDTH - 32}
                  height={180}
                  yAxisSuffix=" kg"
                  fromNumber={minWeight}
                  chartConfig={{
                    backgroundGradientFrom: colors.card,
                    backgroundGradientTo: colors.card,
                    decimalPlaces: 1,
                    color: (opacity = 1) => `rgba(255, 107, 53, ${opacity})`,
                    labelColor: () => colors.textSecondary,
                    propsForDots: {
                      r: '4',
                      strokeWidth: '2',
                      stroke: colors.accent,
                    },
                    propsForBackgroundLines: {
                      stroke: colors.border,
                      strokeDasharray: '',
                    },
                  }}
                  bezier
                  style={styles.chart}
                />
              </View>
            ) : (
              <View style={styles.chartPlaceholder}>
                <Text style={styles.chartPlaceholderEmoji}>📊</Text>
                <Text style={styles.chartPlaceholderText}>
                  Log at least 2 weight entries to see your trend chart.
                </Text>
              </View>
            )}

            {/* Weight History */}
            <Text style={styles.sectionTitle}>Weight History</Text>
            {weightLog.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>⚖️</Text>
                <Text style={styles.emptyText}>No weight entries yet.</Text>
              </View>
            ) : (
              [...weightLog]
                .sort((a, b) => b.timestamp - a.timestamp)
                .slice(0, 20)
                .map((entry, i) => (
                  <View key={entry.timestamp || i} style={styles.historyRow}>
                    <Text style={styles.historyDate}>{formatDate(entry.date)}</Text>
                    <Text style={styles.historyValue}>{entry.weight} kg</Text>
                  </View>
                ))
            )}
          </>
        )}

        {/* Measurements Tab */}
        {activeTab === 'measurements' && (
          <>
            <TouchableOpacity
              style={styles.addMeasureBtn}
              onPress={() => setShowMeasureModal(true)}
              activeOpacity={0.8}
            >
              <Text style={styles.addMeasureBtnText}>+ Log Measurements</Text>
            </TouchableOpacity>

            {/* Latest Measurements */}
            {latestMeasurements ? (
              <View style={styles.measureCard}>
                <Text style={styles.measureCardTitle}>
                  Latest — {formatDate(latestMeasurements.date)}
                </Text>
                {MEASUREMENT_FIELDS.filter((f) => latestMeasurements[f.key]).map((f) => (
                  <View key={f.key} style={styles.measureRow}>
                    <Text style={styles.measureEmoji}>{f.emoji}</Text>
                    <Text style={styles.measureLabel}>{f.label}</Text>
                    <Text style={styles.measureValue}>{latestMeasurements[f.key]} {f.unit}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>📏</Text>
                <Text style={styles.emptyText}>No measurements logged yet.</Text>
              </View>
            )}

            {/* Measurement History */}
            {measurements.length > 1 && (
              <>
                <Text style={styles.sectionTitle}>History</Text>
                {[...measurements]
                  .sort((a, b) => b.timestamp - a.timestamp)
                  .slice(1)
                  .map((entry, i) => (
                    <View key={entry.timestamp || i} style={styles.historyCard}>
                      <Text style={styles.historyCardDate}>{formatDate(entry.date)}</Text>
                      <View style={styles.historyCardMacros}>
                        {MEASUREMENT_FIELDS.filter((f) => entry[f.key]).map((f) => (
                          <Text key={f.key} style={styles.historyCardMacro}>
                            {f.label}: {entry[f.key]}{f.unit}
                          </Text>
                        ))}
                      </View>
                    </View>
                  ))}
              </>
            )}
          </>
        )}

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* Measurement Modal */}
      <Modal visible={showMeasureModal} animationType="slide" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>📏 Log Measurements</Text>
              <TouchableOpacity onPress={() => { setShowMeasureModal(false); setMeasureForm({}); }}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled">
              {MEASUREMENT_FIELDS.map((field) => (
                <View key={field.key} style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>{field.emoji} {field.label} ({field.unit})</Text>
                  <TextInput
                    style={styles.input}
                    placeholder={`e.g. 90`}
                    placeholderTextColor={colors.textMuted}
                    value={measureForm[field.key] || ''}
                    onChangeText={(v) => setMeasureForm((f) => ({ ...f, [field.key]: v }))}
                    keyboardType="decimal-pad"
                  />
                </View>
              ))}
              <TouchableOpacity style={styles.submitBtn} onPress={handleLogMeasurements}>
                <Text style={styles.submitBtnText}>Save Measurements</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};

const SummaryCard = ({ emoji, label, value, color }) => (
  <View style={styles.summaryCard}>
    <Text style={styles.summaryEmoji}>{emoji}</Text>
    <Text style={[styles.summaryValue, { color }]}>{value}</Text>
    <Text style={styles.summaryLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 30 },
  title: { fontSize: 28, fontWeight: 'bold', color: colors.text, marginBottom: 16 },

  summaryRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  summaryCard: {
    flex: 1, backgroundColor: colors.card, borderRadius: 14,
    padding: 12, alignItems: 'center', borderWidth: 1, borderColor: colors.border,
  },
  summaryEmoji: { fontSize: 20, marginBottom: 4 },
  summaryValue: { fontSize: 16, fontWeight: 'bold', color: colors.text },
  summaryLabel: { fontSize: 10, color: colors.textSecondary, marginTop: 3, textAlign: 'center' },

  tabRow: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabBtn: {
    flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center',
  },
  tabBtnActive: { backgroundColor: colors.accent },
  tabBtnText: { fontSize: 13, color: colors.textSecondary, fontWeight: '600' },
  tabBtnTextActive: { color: '#fff', fontWeight: '700' },

  logCard: {
    backgroundColor: colors.card, borderRadius: 14, padding: 16,
    marginBottom: 16, borderWidth: 1, borderColor: colors.border,
  },
  logTitle: { fontSize: 15, fontWeight: '700', color: colors.text, marginBottom: 10 },
  logRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logInput: {
    flex: 1, backgroundColor: colors.cardAlt, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 16,
    color: colors.text, borderWidth: 1, borderColor: colors.border,
  },
  logUnit: { fontSize: 15, color: colors.textSecondary, fontWeight: '600' },
  logBtn: {
    backgroundColor: colors.accent, borderRadius: 10,
    paddingHorizontal: 18, paddingVertical: 12,
  },
  logBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },

  chartCard: {
    backgroundColor: colors.card, borderRadius: 14, padding: 16,
    marginBottom: 16, borderWidth: 1, borderColor: colors.border,
  },
  chartTitle: { fontSize: 14, fontWeight: '700', color: colors.text, marginBottom: 10 },
  chart: { borderRadius: 10, marginLeft: -8 },

  chartPlaceholder: {
    backgroundColor: colors.card, borderRadius: 14, padding: 30,
    marginBottom: 16, alignItems: 'center', borderWidth: 1, borderColor: colors.border,
  },
  chartPlaceholderEmoji: { fontSize: 40, marginBottom: 10 },
  chartPlaceholderText: {
    fontSize: 13, color: colors.textSecondary, textAlign: 'center', lineHeight: 20,
  },

  sectionTitle: { fontSize: 17, fontWeight: 'bold', color: colors.text, marginBottom: 10 },

  historyRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    backgroundColor: colors.card, borderRadius: 10, padding: 12,
    marginBottom: 8, borderWidth: 1, borderColor: colors.border,
  },
  historyDate: { fontSize: 14, color: colors.textSecondary },
  historyValue: { fontSize: 15, fontWeight: '700', color: colors.accent },

  emptyState: { alignItems: 'center', paddingVertical: 40 },
  emptyEmoji: { fontSize: 44, marginBottom: 12 },
  emptyText: { fontSize: 15, color: colors.textSecondary },

  addMeasureBtn: {
    backgroundColor: colors.accent, borderRadius: 14, paddingVertical: 14,
    alignItems: 'center', marginBottom: 16,
  },
  addMeasureBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },

  measureCard: {
    backgroundColor: colors.card, borderRadius: 14, padding: 16,
    marginBottom: 16, borderWidth: 1, borderColor: colors.border,
  },
  measureCardTitle: { fontSize: 14, fontWeight: '700', color: colors.textSecondary, marginBottom: 12 },
  measureRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  measureEmoji: { fontSize: 18 },
  measureLabel: { flex: 1, fontSize: 14, color: colors.text },
  measureValue: { fontSize: 15, fontWeight: '700', color: colors.accent },

  historyCard: {
    backgroundColor: colors.card, borderRadius: 12, padding: 12,
    marginBottom: 10, borderWidth: 1, borderColor: colors.border,
  },
  historyCardDate: { fontSize: 13, fontWeight: '700', color: colors.textSecondary, marginBottom: 6 },
  historyCardMacros: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  historyCardMacro: { fontSize: 12, color: colors.text, backgroundColor: colors.cardAlt,
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },

  // Modal
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.background, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    paddingHorizontal: 20, paddingTop: 20, paddingBottom: 40,
    maxHeight: '85%', borderTopWidth: 1, borderColor: colors.border,
  },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20,
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: colors.text },
  modalClose: { fontSize: 18, color: colors.textSecondary, padding: 4 },
  inputGroup: { marginBottom: 12 },
  inputLabel: { fontSize: 13, color: colors.textSecondary, fontWeight: '600', marginBottom: 6 },
  input: {
    backgroundColor: colors.card, borderRadius: 12, paddingHorizontal: 14,
    paddingVertical: 12, fontSize: 15, color: colors.text,
    borderWidth: 1, borderColor: colors.border,
  },
  submitBtn: {
    backgroundColor: colors.accent, borderRadius: 14, paddingVertical: 15,
    alignItems: 'center', marginTop: 8,
  },
  submitBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});

export default ProgressScreen;
