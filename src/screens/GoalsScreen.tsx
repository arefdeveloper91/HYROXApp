
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function GoalsScreen({ navigation }: any) {
  const [targetTime, setTargetTime] = useState('01:30:00');
  const [targetWeight, setTargetWeight] = useState('80');
  const [weeklyWorkouts, setWeeklyWorkouts] = useState('5');

  const saveGoals = async () => {
    if (
      !targetTime.trim() ||
      !targetWeight.trim() ||
      !weeklyWorkouts.trim()
    ) {
      Alert.alert('Atenção', 'Preencha todas as metas.');
      return;
    }

    const weight = Number(targetWeight);
    const workouts = Number(weeklyWorkouts);

    if (
      !/^\d{2}:\d{2}:\d{2}$/.test(targetTime) ||
      Number(targetTime.split(':')[1]) > 59 ||
      Number(targetTime.split(':')[2]) > 59 ||
      weight <= 0 ||
      workouts < 1 ||
      workouts > 14 ||
      !Number.isFinite(weight) ||
      !Number.isInteger(workouts)
    ) {
      Alert.alert('Dados inválidos', 'Confira os valores informados.');
      return;
    }

    try {
      await AsyncStorage.setItem(
        '@hyrox:goals',
        JSON.stringify({
          targetTime,
          targetWeight,
          weeklyWorkouts,
        })
      );

      Alert.alert('Sucesso', 'Suas metas foram salvas!');
      navigation.goBack();
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar suas metas.');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>ATHLETE GOALS</Text>
      <Text style={styles.subtitle}>
        Define your next performance targets.
      </Text>

      <View style={styles.card}>
        <Text style={styles.label}>HYROX TARGET TIME</Text>
        <TextInput
          style={styles.input}
          value={targetTime}
          onChangeText={setTargetTime}
          placeholder="01:30:00"
          placeholderTextColor="#777"
        />

        <Text style={styles.hint}>Formato: HH:MM:SS</Text>

        <Text style={styles.label}>TARGET BODY WEIGHT (KG)</Text>
        <TextInput
          style={styles.input}
          value={targetWeight}
          onChangeText={setTargetWeight}
          keyboardType="decimal-pad"
          placeholder="80"
          placeholderTextColor="#777"
        />

        <Text style={styles.label}>WORKOUTS PER WEEK</Text>
        <TextInput
          style={styles.input}
          value={weeklyWorkouts}
          onChangeText={setWeeklyWorkouts}
          keyboardType="number-pad"
          placeholder="5"
          placeholderTextColor="#777"
        />

        <TouchableOpacity
          style={styles.button}
          onPress={saveGoals}
        >
          <Text style={styles.buttonText}>SAVE MY GOALS</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backText}>BACK</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#080808',
    padding: 20,
  },
  title: {
    color: '#A855F7',
    fontSize: 28,
    fontWeight: '900',
    marginTop: 25,
  },
  subtitle: {
    color: '#999',
    fontSize: 14,
    marginTop: 8,
    marginBottom: 25,
  },
  card: {
    backgroundColor: '#151515',
    borderRadius: 16,
    padding: 20,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    marginTop: 18,
    marginBottom: 10,
  },
  input: {
    backgroundColor: '#242424',
    color: '#FFFFFF',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  hint: {
    color: '#777',
    fontSize: 11,
    marginTop: 6,
  },
  button: {
    backgroundColor: '#9333EA',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 30,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 14,
  },
  backButton: {
    padding: 18,
    alignItems: 'center',
    marginBottom: 30,
  },
  backText: {
    color: '#999',
    fontWeight: '700',
  },
});
