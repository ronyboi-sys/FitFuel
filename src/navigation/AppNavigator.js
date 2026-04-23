import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';

import DashboardScreen from '../screens/DashboardScreen';
import WorkoutScreen from '../screens/WorkoutScreen';
import WorkoutDetailScreen from '../screens/WorkoutDetailScreen';
import DietScreen from '../screens/DietScreen';
import ProgressScreen from '../screens/ProgressScreen';
import WaterScreen from '../screens/WaterScreen';
import BMIScreen from '../screens/BMIScreen';
import SettingsScreen from '../screens/SettingsScreen';

import colors from '../theme/colors';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// ─── Custom Tab Bar Icon ───
const TabIcon = ({ label, emoji, focused }) => (
  <View style={[styles.tabIconContainer, focused && styles.tabIconFocused]}>
    <Text style={styles.tabEmoji}>{emoji}</Text>
    <Text style={[styles.tabLabel, focused && styles.tabLabelFocused]}>
      {label}
    </Text>
  </View>
);

// ─── Workout Stack (for detail screen) ───
const WorkoutStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: { backgroundColor: colors.background },
      headerTintColor: colors.text,
      headerTitleStyle: { fontWeight: 'bold', color: colors.text },
      headerBackTitleVisible: false,
      cardStyle: { backgroundColor: colors.background },
    }}
  >
    <Stack.Screen
      name="WorkoutList"
      component={WorkoutScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="WorkoutDetail"
      component={WorkoutDetailScreen}
      options={({ route }) => ({
        title: route.params?.workout?.name || 'Workout',
        headerStyle: { backgroundColor: colors.card, elevation: 0, shadowOpacity: 0 },
      })}
    />
  </Stack.Navigator>
);

// ─── Main Tab Navigator ───
const MainTabs = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarStyle: styles.tabBar,
      tabBarShowLabel: false,
    }}
  >
    <Tab.Screen
      name="Dashboard"
      component={DashboardScreen}
      options={{
        tabBarIcon: ({ focused }) => (
          <TabIcon label="Home" emoji="🏠" focused={focused} />
        ),
      }}
    />
    <Tab.Screen
      name="Workouts"
      component={WorkoutStack}
      options={{
        tabBarIcon: ({ focused }) => (
          <TabIcon label="Workout" emoji="💪" focused={focused} />
        ),
      }}
    />
    <Tab.Screen
      name="Diet"
      component={DietScreen}
      options={{
        tabBarIcon: ({ focused }) => (
          <TabIcon label="Diet" emoji="🥗" focused={focused} />
        ),
      }}
    />
    <Tab.Screen
      name="Progress"
      component={ProgressScreen}
      options={{
        tabBarIcon: ({ focused }) => (
          <TabIcon label="Progress" emoji="📈" focused={focused} />
        ),
      }}
    />
    <Tab.Screen
      name="More"
      component={MoreStack}
      options={{
        tabBarIcon: ({ focused }) => (
          <TabIcon label="More" emoji="⚙️" focused={focused} />
        ),
      }}
    />
  </Tab.Navigator>
);

// ─── More Stack (Water, BMI, Settings) ───
const MoreStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: { backgroundColor: colors.background, elevation: 0, shadowOpacity: 0 },
      headerTintColor: colors.text,
      headerTitleStyle: { fontWeight: 'bold' },
      headerBackTitleVisible: false,
      cardStyle: { backgroundColor: colors.background },
    }}
  >
    <Stack.Screen
      name="MoreMenu"
      component={MoreMenuScreen}
      options={{ title: 'More', headerShown: false }}
    />
    <Stack.Screen name="Water" component={WaterScreen} options={{ title: '💧 Water Intake' }} />
    <Stack.Screen name="BMI" component={BMIScreen} options={{ title: '⚖️ BMI Calculator' }} />
    <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: '⚙️ Settings' }} />
  </Stack.Navigator>
);

// ─── More Menu Screen ───
const MoreMenuScreen = ({ navigation }) => (
  <View style={styles.moreContainer}>
    <Text style={styles.moreTitle}>More</Text>
    {[
      { emoji: '💧', label: 'Water Intake', sub: 'Track daily hydration', screen: 'Water' },
      { emoji: '⚖️', label: 'BMI Calculator', sub: 'Check your body mass index', screen: 'BMI' },
      { emoji: '⚙️', label: 'Settings', sub: 'Profile, goals & notifications', screen: 'Settings' },
    ].map((item) => (
      <TouchableOpacity
        key={item.screen}
        style={styles.moreItem}
        onPress={() => navigation.navigate(item.screen)}
        activeOpacity={0.7}
      >
        <View style={styles.moreItemLeft}>
          <View style={styles.moreIcon}>
            <Text style={{ fontSize: 22 }}>{item.emoji}</Text>
          </View>
          <View>
            <Text style={styles.moreItemLabel}>{item.label}</Text>
            <Text style={styles.moreItemSub}>{item.sub}</Text>
          </View>
        </View>
        <Text style={styles.chevron}>›</Text>
      </TouchableOpacity>
    ))}
  </View>
);

// ─── Root Navigator ───
const AppNavigator = () => (
  <NavigationContainer>
    <MainTabs />
  </NavigationContainer>
);

export default AppNavigator;

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.card,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    height: 65,
    paddingTop: 5,
    paddingBottom: 8,
  },
  tabIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    minWidth: 56,
  },
  tabIconFocused: {
    backgroundColor: colors.accent + '18',
  },
  tabEmoji: {
    fontSize: 20,
  },
  tabLabel: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 2,
    fontWeight: '500',
  },
  tabLabelFocused: {
    color: colors.accent,
    fontWeight: '700',
  },
  // More Menu
  moreContainer: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  moreTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 24,
  },
  moreItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  moreItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  moreIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreItemLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  moreItemSub: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  chevron: {
    fontSize: 24,
    color: colors.textMuted,
    fontWeight: '300',
  },
});
