
import React, { useCallback, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

interface WeightEntry {
  id: string;
  weight: number;
  date: string;
}

interface AthleteGoals {
  targetTime: string;
  targetWeight: string;
  weeklyWorkouts: string;
}

const STORAGE_KEY = '@hyrox:weight-history';
const GOALS_KEY = '@hyrox:goals';

export default function ProgressScreen({ navigation }: any) {
  const [weight, setWeight] = useState('');
  const [entries, setEntries] = useState<WeightEntry[]>([]);
  const [goals, setGoals] = useState<AthleteGoals | null>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        try {
          const [savedEntries, savedGoals] = await Promise.all([
            AsyncStorage.getItem(STORAGE_KEY),
            AsyncStorage.getItem(GOALS_KEY),
          ]);

          if (savedEntries) {
            const parsedEntries = JSON.parse(savedEntries);
            setEntries(Array.isArray(parsedEntries) ? parsedEntries : []);
          } else {
            setEntries([]);
          }

          if (savedGoals) {
            setGoals(JSON.parse(savedGoals));
          } else {
            setGoals(null);
          }
        } catch (error) {
          Alert.alert('Error', 'Could not load your progress data.');
        } finally {
          setLoading(false);
        }
      };

      loadData();
    }, [])
  );

  const saveEntries = async (updatedEntries: WeightEntry[]) => {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updatedEntries)
    );

    setEntries(updatedEntries);
  };

  const registerWeight = async () => {
    const numericWeight = Number(weight.replace(',', '.'));

    if (
      !weight.trim() ||
      !Number.isFinite(numericWeight) ||
      numericWeight < 20 ||
      numericWeight > 500
    ) {
      Alert.alert(
        'Invalid weight',
        'Enter a valid weight between 20 and 500 kg.'
      );
      return;
    }

    const newEntry: WeightEntry = {
      id: `${Date.now()}`,
      weight: numericWeight,
      date: new Date().toISOString(),
    };

    try {
      const updatedEntries = [newEntry, ...entries];

      await saveEntries(updatedEntries);
      setWeight('');

      Alert.alert('Success', 'Your weight has been registered!');
    } catch (error) {
      Alert.alert('Error', 'Could not save your weight.');
    }
  };

  const deleteEntry = (id: string) => {
    Alert.alert(
      'Delete record',
      'Do you want to delete this weight record?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const updatedEntries = entries.filter(
                (entry) => entry.id !== id
              );

              await saveEntries(updatedEntries);
            } catch {
              Alert.alert('Error', 'Could not delete this record.');
            }
          },
        },
      ]
    );
  };

  const sortedEntries = [...entries].sort(
    (a, b) =>
      new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const firstWeight = sortedEntries[0]?.weight;

  const latestWeight = sortedEntries.length > 0
    ? [...entries].sort(
        (a, b) =>
          new Date(b.date).getTime() - new Date(a.date).getTime()
      )[0].weight
    : undefined;

  const weightDifference =
    firstWeight !== undefined && latestWeight !== undefined
      ? latestWeight - firstWeight
      : 0;

  const targetWeight = goals?.targetWeight
    ? Number(goals.targetWeight.replace(',', '.'))
    : NaN;

  const hasTargetWeight =
    Number.isFinite(targetWeight) && targetWeight > 0;

  const remainingWeight =
    latestWeight !== undefined && hasTargetWeight
      ? Math.abs(latestWeight - targetWeight)
      : 0;

  const goalReached =
    latestWeight !== undefined &&
    hasTargetWeight &&
    remainingWeight <= 0.1;

  let goalProgress = 0;

  if (
    firstWeight !== undefined &&
    latestWeight !== undefined &&
    hasTargetWeight
  ) {
    const initialDistance = Math.abs(firstWeight - targetWeight);
    const currentDistance = Math.abs(latestWeight - targetWeight);

    if (initialDistance <= 0.1) {
      goalProgress = goalReached ? 100 : 0;
    } else {
      goalProgress = Math.max(
        0,
        Math.min(
          100,
          ((initialDistance - currentDistance) / initialDistance) * 100
        )
      );
    }
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR');
  };

  const minWeight = sortedEntries.length
    ? Math.min(...sortedEntries.map((entry) => entry.weight))
    : 0;

  const maxWeight = sortedEntries.length
    ? Math.max(...sortedEntries.map((entry) => entry.weight))
    : 0;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>ATHLETE PROGRESS</Text>

      <Text style={styles.subtitle}>
        Track your body weight and physical evolution.
      </Text>

      {/* CURRENT WEIGHT */}

      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>CURRENT WEIGHT</Text>

        <Text style={styles.summaryValue}>
          {latestWeight !== undefined
            ? `${latestWeight.toFixed(1)} KG`
            : '-- KG'}
        </Text>

        <Text style={styles.summaryLabel}>
          {weightDifference === 0
            ? 'NO CHANGE RECORDED'
            : `${weightDifference > 0 ? '+' : ''}${weightDifference.toFixed(1)} KG SINCE FIRST RECORD`}
        </Text>
      </View>

      {/* WEIGHT GOAL */}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>WEIGHT GOAL</Text>

        {!hasTargetWeight ? (
          <>
            <Text style={styles.emptyText}>
              You haven't set your target weight yet.
              Create your goal to track your progress here.
            </Text>

            <TouchableOpacity
              style={styles.button}
              onPress={() => navigation.navigate('Goals')}
            >
              <Text style={styles.buttonText}>
                SET MY WEIGHT GOAL
              </Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.targetLabel}>YOUR TARGET WEIGHT</Text>

            <Text style={styles.targetValue}>
              {targetWeight.toFixed(1)} KG
            </Text>

            {latestWeight !== undefined ? (
              <>
                <View style={styles.goalInfoRow}>
                  <Text style={styles.goalInfoLabel}>
                    CURRENT: {latestWeight.toFixed(1)} KG
                  </Text>

                  <Text style={styles.goalInfoLabel}>
                    TARGET: {targetWeight.toFixed(1)} KG
                  </Text>
                </View>

                <View style={styles.goalProgressBackground}>
                  <View
                    style={[
                      styles.goalProgressFill,
                      { width: `${goalProgress}%` },
                    ]}
                  />
                </View>

                <Text style={styles.goalPercentage}>
                  {Math.round(goalProgress)}% OF GOAL COMPLETED
                </Text>

                <View style={styles.remainingCard}>
                  <Text style={styles.remainingLabel}>
                    {goalReached
                      ? 'GOAL ACHIEVED!'
                      : latestWeight > targetWeight
                        ? 'WEIGHT TO LOSE'
                        : 'WEIGHT TO GAIN'}
                  </Text>

                  <Text style={styles.remainingValue}>
                    {goalReached
                      ? 'TARGET REACHED'
                      : `${remainingWeight.toFixed(1)} KG`}
                  </Text>
                </View>
              </>
            ) : (
              <Text style={styles.emptyText}>
                Register your first weight to calculate your progress.
              </Text>
            )}

            <TouchableOpacity
              style={styles.editGoalButton}
              onPress={() => navigation.navigate('Goals')}
            >
              <Text style={styles.editGoalText}>
                EDIT MY WEIGHT GOAL →
              </Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* REGISTER WEIGHT */}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>REGISTER WEIGHT</Text>

        <TextInput
          style={styles.input}
          value={weight}
          onChangeText={setWeight}
          placeholder="Enter your weight in kg"
          placeholderTextColor="#777"
          keyboardType="decimal-pad"
        />

        <TouchableOpacity
          style={styles.button}
          onPress={registerWeight}
        >
          <Text style={styles.buttonText}>SAVE WEIGHT</Text>
        </TouchableOpacity>
      </View>

      {/* WEIGHT EVOLUTION */}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>WEIGHT EVOLUTION</Text>

        {loading ? (
          <Text style={styles.emptyText}>
            Loading history...
          </Text>
        ) : sortedEntries.length === 0 ? (
          <Text style={styles.emptyText}>
            Register your first weight to start tracking your progress.
          </Text>
        ) : (
          <>
            <View style={styles.chartInfo}>
              <Text style={styles.chartInfoText}>
                LOWEST: {minWeight.toFixed(1)} KG
              </Text>

              <Text style={styles.chartInfoText}>
                HIGHEST: {maxWeight.toFixed(1)} KG
              </Text>
            </View>

            <View style={styles.chart}>
              {sortedEntries.slice(-8).map((entry) => {
                const range = maxWeight - minWeight;

                const barHeight = range === 0
                  ? 90
                  : 35 + ((entry.weight - minWeight) / range) * 100;

                return (
                  <View key={entry.id} style={styles.chartColumn}>
                    <Text style={styles.barValue}>
                      {entry.weight.toFixed(1)}
                    </Text>

                    <View
                      style={[
                        styles.bar,
                        { height: barHeight },
                      ]}
                    />

                    <Text style={styles.barDate}>
                      {formatDate(entry.date)}
                    </Text>
                  </View>
                );
              })}
            </View>
          </>
        )}
      </View>

      {/* WEIGHT HISTORY */}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>WEIGHT HISTORY</Text>

        {entries.length === 0 ? (
          <Text style={styles.emptyText}>
            No records available yet.
          </Text>
        ) : (
          entries.map((entry) => (
            <View key={entry.id} style={styles.historyItem}>
              <View>
                <Text style={styles.historyWeight}>
                  {entry.weight.toFixed(1)} KG
                </Text>

                <Text style={styles.historyDate}>
                  {formatDate(entry.date)}
                </Text>
              </View>

              <TouchableOpacity
                onPress={() => deleteEntry(entry.id)}
              >
                <Text style={styles.deleteText}>DELETE</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>

      <Text style={styles.footer}>
        HYROX+ PERFORMANCE SYSTEM
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101014',
    padding: 20,
  },
  title: {
    color: '#C084FC',
    fontSize: 27,
    fontWeight: '900',
    marginTop: 20,
  },
  subtitle: {
    color: '#85858F',
    fontSize: 13,
    marginTop: 8,
    marginBottom: 25,
  },
  summaryCard: {
    backgroundColor: '#251438',
    borderRadius: 15,
    padding: 22,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#7133A8',
  },
  summaryLabel: {
    color: '#C4A5E8',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  summaryValue: {
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: '900',
    marginVertical: 12,
  },
  card: {
    backgroundColor: '#1B1B23',
    borderRadius: 14,
    padding: 18,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#292934',
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 18,
  },
  targetLabel: {
    color: '#85858F',
    fontSize: 10,
    fontWeight: '800',
  },
  targetValue: {
    color: '#C084FC',
    fontSize: 34,
    fontWeight: '900',
    marginTop: 8,
    marginBottom: 20,
  },
  goalInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 8,
  },
  goalInfoLabel: {
    color: '#C084FC',
    fontSize: 9,
    fontWeight: '800',
  },
  goalProgressBackground: {
    height: 12,
    backgroundColor: '#33333D',
    borderRadius: 10,
    overflow: 'hidden',
  },
  goalProgressFill: {
    height: '100%',
    backgroundColor: '#9333EA',
    borderRadius: 10,
  },
  goalPercentage: {
    color: '#C084FC',
    fontSize: 10,
    fontWeight: '900',
    marginTop: 10,
  },
  remainingCard: {
    backgroundColor: '#292034',
    borderRadius: 10,
    padding: 15,
    marginTop: 18,
  },
  remainingLabel: {
    color: '#C4A5E8',
    fontSize: 10,
    fontWeight: '800',
  },
  remainingValue: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '900',
    marginTop: 7,
  },
  editGoalButton: {
    borderWidth: 1,
    borderColor: '#9333EA',
    borderRadius: 9,
    padding: 14,
    alignItems: 'center',
    marginTop: 18,
  },
  editGoalText: {
    color: '#C084FC',
    fontSize: 11,
    fontWeight: '900',
  },
  input: {
    backgroundColor: '#292934',
    borderRadius: 9,
    padding: 15,
    color: '#FFFFFF',
    fontSize: 16,
  },
  button: {
    backgroundColor: '#9333EA',
    borderRadius: 9,
    padding: 16,
    alignItems: 'center',
    marginTop: 15,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 12,
  },
  emptyText: {
    color: '#85858F',
    fontSize: 12,
    lineHeight: 20,
  },
  chartInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  chartInfoText: {
    color: '#C084FC',
    fontSize: 10,
    fontWeight: '800',
  },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    minHeight: 180,
    paddingTop: 20,
  },
  chartColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  barValue: {
    color: '#FFFFFF',
    fontSize: 9,
    marginBottom: 7,
  },
  bar: {
    width: 16,
    backgroundColor: '#9333EA',
    borderRadius: 5,
    minHeight: 35,
  },
  barDate: {
    color: '#85858F',
    fontSize: 8,
    marginTop: 8,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#30303A',
  },
  historyWeight: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
  historyDate: {
    color: '#85858F',
    fontSize: 10,
    marginTop: 5,
  },
  deleteText: {
    color: '#F87171',
    fontSize: 10,
    fontWeight: '900',
  },
  footer: {
    color: '#55555F',
    fontSize: 9,
    textAlign: 'center',
    letterSpacing: 2,
    marginVertical: 25,
  },
});
