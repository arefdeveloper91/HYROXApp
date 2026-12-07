
import React, { useCallback, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';

import {
  NavigationContainer,
  useFocusEffect,
} from '@react-navigation/native';

import {
  createNativeStackNavigator,
} from '@react-navigation/native-stack';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { supabase } from './src/lib/supabase';

import { AthleteProvider, useAthlete } from './src/context/AthleteContext';
import { WorkoutProvider, useWorkout } from './src/context/WorkoutContext';

import RegisterScreen from './src/screens/RegisterScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import TrainingScreen from './src/screens/TrainingScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import AnalyticsScreen from './src/screens/AnalyticsScreen';
import ComparisonScreen from './src/screens/ComparisonScreen';
import GoalsScreen from './src/screens/GoalsScreen';
import ProgressScreen from './src/screens/ProgressScreen';

export type RootStackParamList = {
  Home: undefined;
  Login: undefined;
  Register: undefined;
  Profile: undefined;
  Training: undefined;
  History: undefined;
  Analytics: undefined;
  Comparison: undefined;
  Goals: undefined;
  Progress: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

interface AthleteGoals {
  targetTime: string;
  targetWeight: string;
  weeklyWorkouts: string;
}

// DASHBOARD

function HomeScreen({ navigation }: any) {
  const { athlete } = useAthlete();
  const { workouts } = useWorkout();

  const [goals, setGoals] = useState<AthleteGoals | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const loadGoals = async () => {
        try {
          const savedGoals = await AsyncStorage.getItem('@hyrox:goals');

          if (active) {
            setGoals(savedGoals ? JSON.parse(savedGoals) : null);
          }
        } catch (error) {
          console.log('Error loading goals:', error);
        }
      };

      loadGoals();

      return () => {
        active = false;
      };
    }, [])
  );

  const totalWorkouts = workouts.length;

  const totalSeconds = workouts.reduce(
    (total, workout) => total + workout.durationSeconds,
    0
  );

  const totalHours = (totalSeconds / 3600).toFixed(1);

  const totalStations = workouts.reduce(
    (total, workout) => total + workout.completedStations,
    0
  );

  const now = new Date();

  const weekStart = new Date(now);
  const day = weekStart.getDay();

  weekStart.setDate(weekStart.getDate() - ((day + 6) % 7));
  weekStart.setHours(0, 0, 0, 0);

  const workoutsThisWeek = workouts.filter((workout) => {
    const workoutDate = new Date(workout.date);

    return (
      !isNaN(workoutDate.getTime()) &&
      workoutDate >= weekStart &&
      workoutDate <= now
    );
  }).length;

  const weeklyTarget = Number(goals?.weeklyWorkouts || 0);

  const weeklyProgress = weeklyTarget > 0
    ? Math.min((workoutsThisWeek / weeklyTarget) * 100, 100)
    : 0;

  const stations = [
    'Ski Erg',
    'Sled Push',
    'Sled Pull',
    'Burpee Broad Jump',
    'Rowing',
    'Farmers Carry',
    'Sandbag Lunges',
    'Wall Balls',
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>
            HYROX<Text style={styles.logoPlus}>+</Text>
          </Text>

          <Text style={styles.subtitle}>
            ATHLETE PERFORMANCE
          </Text>
        </View>

        <TouchableOpacity
          style={styles.profileButton}
          onPress={() => navigation.navigate('Profile')}
        >
          <Text style={styles.profileButtonText}>PROFILE</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.welcomeSection}>
        <Text style={styles.welcomeLabel}>WELCOME BACK</Text>

        <Text style={styles.welcomeName}>
          {athlete?.name || 'ATHLETE'}
        </Text>

        <Text style={styles.welcomeDescription}>
          Your next challenge starts now.
        </Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{totalWorkouts}</Text>
          <Text style={styles.statLabel}>WORKOUTS</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{totalHours}</Text>
          <Text style={styles.statLabel}>HOURS</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{totalStations}</Text>
          <Text style={styles.statLabel}>STATIONS</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>YOUR ATHLETE GOALS</Text>

      <View style={styles.goalsCard}>
        {goals ? (
          <>
            <View style={styles.goalRow}>
              <Text style={styles.goalLabel}>HYROX TARGET TIME</Text>
              <Text style={styles.goalValue}>{goals.targetTime}</Text>
            </View>

            <View style={styles.goalRow}>
              <Text style={styles.goalLabel}>TARGET WEIGHT</Text>
              <Text style={styles.goalValue}>
                {goals.targetWeight} KG
              </Text>
            </View>

            <View style={styles.goalRow}>
              <Text style={styles.goalLabel}>WEEKLY WORKOUTS</Text>
              <Text style={styles.goalValue}>
                {workoutsThisWeek} / {weeklyTarget}
              </Text>
            </View>

            <View style={styles.progressBackground}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${weeklyProgress}%` },
                ]}
              />
            </View>

            <Text style={styles.progressText}>
              {Math.round(weeklyProgress)}% WEEKLY PROGRESS
            </Text>

            <TouchableOpacity
              style={styles.editGoalsButton}
              onPress={() => navigation.navigate('Goals')}
            >
              <Text style={styles.editGoalsText}>EDIT MY GOALS →</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.goalLabel}>
              YOU HAVEN'T SET YOUR GOALS YET.
            </Text>

            <TouchableOpacity
              style={styles.goalButton}
              onPress={() => navigation.navigate('Goals')}
            >
              <Text style={styles.goalButtonText}>
                CREATE MY GOALS →
              </Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      <Text style={styles.sectionTitle}>YOUR TRAINING</Text>

      <TouchableOpacity
        style={styles.primaryButton}
        onPress={() => navigation.navigate('Training')}
      >
        <Text style={styles.primaryButtonText}>
          START WORKOUT
        </Text>

        <Text style={styles.buttonArrow}>→</Text>
      </TouchableOpacity>

      <View style={styles.menuContainer}>
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => navigation.navigate('History')}
        >
          <Text style={styles.menuIcon}>◷</Text>
          <View style={styles.menuTextContainer}>
            <Text style={styles.menuTitle}>Workout History</Text>
            <Text style={styles.menuDescription}>
              Review your previous training sessions
            </Text>
          </View>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => navigation.navigate('Analytics')}
        >
          <Text style={styles.menuIcon}>▥</Text>
          <View style={styles.menuTextContainer}>
            <Text style={styles.menuTitle}>
              Performance Analytics
            </Text>
            <Text style={styles.menuDescription}>
              Track your progress and performance
            </Text>
          </View>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => navigation.navigate('Comparison')}
        >
          <Text style={styles.menuIcon}>↗</Text>
          <View style={styles.menuTextContainer}>
            <Text style={styles.menuTitle}>
              Workout Comparison
            </Text>
            <Text style={styles.menuDescription}>
              Compare your latest training sessions
            </Text>
          </View>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => navigation.navigate('Goals')}
        >
          <Text style={styles.menuIcon}>◎</Text>
          <View style={styles.menuTextContainer}>
            <Text style={styles.menuTitle}>Athlete Goals</Text>
            <Text style={styles.menuDescription}>
              Set your personal performance targets
            </Text>
          </View>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => navigation.navigate('Progress')}
        >
          <Text style={styles.menuIcon}>↗</Text>
          <View style={styles.menuTextContainer}>
            <Text style={styles.menuTitle}>Athlete Progress</Text>
            <Text style={styles.menuDescription}>
              Track your body weight and progress over time
            </Text>
          </View>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => navigation.navigate('Profile')}
        >
          <Text style={styles.menuIcon}>◉</Text>
          <View style={styles.menuTextContainer}>
            <Text style={styles.menuTitle}>Athlete Profile</Text>
            <Text style={styles.menuDescription}>
              Manage your personal information
            </Text>
          </View>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>HYROX STATIONS</Text>

      <View style={styles.stationsContainer}>
        {stations.map((station, index) => (
          <View key={station} style={styles.stationItem}>
            <Text style={styles.stationNumber}>
              {String(index + 1).padStart(2, '0')}
            </Text>
            <Text style={styles.stationName}>{station}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.footer}>
        HYROX+ PERFORMANCE SYSTEM
      </Text>
    </ScrollView>
  );
}

// LOGIN REAL COM SUPABASE

function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleLogin() {
    if (!email.trim() || !password) {
      Alert.alert(
        'Missing information',
        'Enter your email and password.'
      );
      return;
    }

    setSaving(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        throw error;
      }

      // AthleteContext acompanha a sessão e libera o Dashboard.
    } catch (error: any) {
      Alert.alert(
        'Login failed',
        error?.message || 'Could not sign in. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView
      style={styles.loginContainer}
      contentContainerStyle={styles.loginContent}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.logo}>
        HYROX<Text style={styles.logoPlus}>+</Text>
      </Text>

      <Text style={styles.loginTitle}>ATHLETE ACCESS</Text>

      <Text style={styles.loginDescription}>
        Sign in to access your HYROX+ performance dashboard.
      </Text>

      <Text style={styles.loginLabel}>EMAIL</Text>
      <TextInput
        style={styles.loginInput}
        placeholder="your@email.com"
        placeholderTextColor="#777783"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />

      <Text style={styles.loginLabel}>PASSWORD</Text>
      <TextInput
        style={styles.loginInput}
        placeholder="Your password"
        placeholderTextColor="#777783"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
      />

      <TouchableOpacity
        style={[
          styles.primaryButton,
          saving && styles.disabledButton,
        ]}
        onPress={handleLogin}
        disabled={saving}
      >
        <Text style={styles.primaryButtonText}>
          {saving ? 'SIGNING IN...' : 'LOGIN'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={() => navigation.navigate('Register')}
      >
        <Text style={styles.secondaryButtonText}>
          CREATE NEW ACCOUNT
        </Text>
      </TouchableOpacity>

      <Text style={styles.loginFooter}>
        HYROX+ PERFORMANCE SYSTEM
      </Text>
    </ScrollView>
  );
}

// CARREGAMENTO DA SESSÃO

function LoadingScreen() {
  return (
    <View style={styles.loadingContainer}>
      <Text style={styles.logo}>
        HYROX<Text style={styles.logoPlus}>+</Text>
      </Text>

      <ActivityIndicator size="large" color="#A855F7" />

      <Text style={styles.loadingText}>
        CHECKING ATHLETE SESSION...
      </Text>
    </View>
  );
}

// NAVEGAÇÃO PROTEGIDA

function AppNavigator() {
  const { athlete, loading } = useAthlete();

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={athlete ? 'Home' : 'Login'}
        screenOptions={{
          headerStyle: {
            backgroundColor: '#101014',
          },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          contentStyle: {
            backgroundColor: '#101014',
          },
        }}
      >
        {athlete ? (
          <>
            <Stack.Screen
              name="Home"
              component={HomeScreen}
              options={{ headerShown: false }}
            />

            <Stack.Screen
              name="Profile"
              component={ProfileScreen}
              options={{ title: 'Athlete Profile' }}
            />

            <Stack.Screen
              name="Training"
              component={TrainingScreen}
              options={{ title: 'Training Session' }}
            />

            <Stack.Screen
              name="History"
              component={HistoryScreen}
              options={{ title: 'Workout History' }}
            />

            <Stack.Screen
              name="Analytics"
              component={AnalyticsScreen}
              options={{ title: 'Performance Analytics' }}
            />

            <Stack.Screen
              name="Comparison"
              component={ComparisonScreen}
              options={{ title: 'Workout Comparison' }}
            />

            <Stack.Screen
              name="Goals"
              component={GoalsScreen}
              options={{ title: 'Athlete Goals' }}
            />

            <Stack.Screen
              name="Progress"
              component={ProgressScreen}
              options={{ title: 'Athlete Progress' }}
            />
          </>
        ) : (
          <>
            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{ headerShown: false }}
            />

            <Stack.Screen
              name="Register"
              component={RegisterScreen}
              options={{ title: 'Create Account' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// APP PRINCIPAL

export default function App() {
  return (
    <AthleteProvider>
      <WorkoutProvider>
        <AppNavigator />
      </WorkoutProvider>
    </AthleteProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101014',
    paddingHorizontal: 22,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 25,
    paddingBottom: 30,
  },
  logo: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: '900',
    letterSpacing: 2,
  },
  logoPlus: {
    color: '#A855F7',
  },
  subtitle: {
    color: '#777780',
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 3,
  },
  profileButton: {
    borderWidth: 1,
    borderColor: '#A855F7',
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  profileButtonText: {
    color: '#C084FC',
    fontSize: 11,
    fontWeight: 'bold',
  },
  welcomeSection: {
    marginBottom: 28,
  },
  welcomeLabel: {
    color: '#A855F7',
    fontSize: 11,
    letterSpacing: 2,
    fontWeight: 'bold',
  },
  welcomeName: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '900',
    marginTop: 8,
  },
  welcomeDescription: {
    color: '#85858F',
    fontSize: 13,
    marginTop: 6,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 32,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#1B1B23',
    borderRadius: 12,
    paddingVertical: 19,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#292934',
  },
  statNumber: {
    color: '#C084FC',
    fontSize: 24,
    fontWeight: '900',
  },
  statLabel: {
    color: '#85858F',
    fontSize: 9,
    marginTop: 7,
    letterSpacing: 1,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 15,
  },
  goalsCard: {
    backgroundColor: '#1B1B23',
    borderRadius: 12,
    padding: 18,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: '#292934',
  },
  goalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  goalLabel: {
    color: '#85858F',
    fontSize: 11,
    fontWeight: '700',
  },
  goalValue: {
    color: '#C084FC',
    fontSize: 15,
    fontWeight: '900',
  },
  progressBackground: {
    height: 9,
    backgroundColor: '#33333D',
    borderRadius: 10,
    overflow: 'hidden',
    marginTop: 5,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#9333EA',
    borderRadius: 10,
  },
  progressText: {
    color: '#C084FC',
    fontSize: 10,
    fontWeight: '800',
    marginTop: 10,
  },
  goalButton: {
    backgroundColor: '#9333EA',
    padding: 13,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },
  goalButtonText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 12,
  },
  editGoalsButton: {
    borderWidth: 1,
    borderColor: '#9333EA',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 18,
  },
  editGoalsText: {
    color: '#C084FC',
    fontSize: 11,
    fontWeight: '900',
  },
  primaryButton: {
    backgroundColor: '#9333EA',
    borderRadius: 10,
    padding: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 13,
    letterSpacing: 1,
  },
  buttonArrow: {
    color: '#FFFFFF',
    fontSize: 23,
  },
  menuContainer: {
    gap: 10,
    marginBottom: 32,
  },
  menuButton: {
    backgroundColor: '#1B1B23',
    borderWidth: 1,
    borderColor: '#292934',
    borderRadius: 10,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIcon: {
    color: '#C084FC',
    fontSize: 25,
    width: 40,
  },
  menuTextContainer: {
    flex: 1,
  },
  menuTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  menuDescription: {
    color: '#85858F',
    fontSize: 10,
    marginTop: 5,
  },
  menuArrow: {
    color: '#A855F7',
    fontSize: 25,
  },
  stationsContainer: {
    backgroundColor: '#1B1B23',
    borderRadius: 12,
    padding: 15,
    marginBottom: 25,
  },
  stationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#292934',
  },
  stationNumber: {
    color: '#A855F7',
    fontWeight: '900',
    width: 40,
    fontSize: 12,
  },
  stationName: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  footer: {
    textAlign: 'center',
    color: '#55555F',
    fontSize: 9,
    letterSpacing: 2,
    marginBottom: 30,
  },
  loginContainer: {
    flex: 1,
    backgroundColor: '#101014',
  },
  loginContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 25,
  },
  loginTitle: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '900',
    marginTop: 35,
  },
  loginDescription: {
    color: '#85858F',
    fontSize: 13,
    marginTop: 10,
    marginBottom: 25,
  },
  loginLabel: {
    color: '#A855F7',
    fontSize: 11,
    fontWeight: '900',
    marginBottom: 9,
    marginTop: 18,
  },
  loginInput: {
    backgroundColor: '#1B1B23',
    borderWidth: 1,
    borderColor: '#292934',
    borderRadius: 10,
    padding: 16,
    color: '#FFFFFF',
    fontSize: 15,
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: '#9333EA',
    borderRadius: 10,
    padding: 17,
    alignItems: 'center',
    marginTop: 5,
  },
  secondaryButtonText: {
    color: '#C084FC',
    fontSize: 12,
    fontWeight: 'bold',
  },
  loginFooter: {
    color: '#55555F',
    fontSize: 9,
    letterSpacing: 2,
    textAlign: 'center',
    marginTop: 45,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#101014',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#85858F',
    fontSize: 10,
    letterSpacing: 2,
    marginTop: 20,
  },
  disabledButton: {
    opacity: 0.6,
  },
});
