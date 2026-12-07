
import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';

import { useAthlete } from '../context/AthleteContext';

export default function ProfileScreen({ navigation }: any) {
  const { athlete, loading, clearAthlete } = useAthlete();

  async function handleLogout() {
    await clearAthlete();
    navigation.navigate('Home');
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#A78BFA" />
        <Text style={styles.loadingText}>LOADING PROFILE...</Text>
      </View>
    );
  }

  if (!athlete) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.title}>ATHLETE PROFILE</Text>

        <Text style={styles.emptyText}>
          You haven't registered an athlete profile yet.
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('Register')}
        >
          <Text style={styles.buttonText}>
            CREATE PROFILE
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate('Home')}
        >
          <Text style={styles.backText}>BACK TO DASHBOARD</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>ATHLETE PROFILE</Text>
        <Text style={styles.subtitle}>
          Your HYROX journey
        </Text>
      </View>

      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {athlete.name.charAt(0).toUpperCase()}
          </Text>
        </View>

        <Text style={styles.name}>{athlete.name}</Text>

        <Text style={styles.category}>
          HYROX {athlete.category}
        </Text>

        <Text style={styles.email}>
          {athlete.email}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>PERSONAL DATA</Text>

      <View style={styles.infoCard}>
        <Info label="Weight" value={`${athlete.weight} kg`} />
        <Info label="Height" value={`${athlete.height} cm`} />
        <Info label="Category" value={athlete.category} />
      </View>

      <Text style={styles.sectionTitle}>PERFORMANCE</Text>

      <View style={styles.infoCard}>
        <Info label="Workouts completed" value="0" />
        <Info label="Training hours" value="0 h" />
        <Info label="Current level" value="Beginner" />
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('Home')}
      >
        <Text style={styles.buttonText}>
          BACK TO DASHBOARD
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleLogout}
      >
        <Text style={styles.logoutText}>
          DELETE PROFILE DATA
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function Info({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#09090D',
    padding: 24,
  },

  loadingContainer: {
    flex: 1,
    backgroundColor: '#09090D',
    justifyContent: 'center',
    alignItems: 'center',
  },

  loadingText: {
    color: '#A78BFA',
    marginTop: 15,
    fontWeight: '800',
  },

  emptyContainer: {
    flex: 1,
    backgroundColor: '#09090D',
    justifyContent: 'center',
    padding: 25,
  },

  header: {
    marginTop: 35,
    marginBottom: 28,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: 1,
  },

  subtitle: {
    color: '#9999A5',
    fontSize: 14,
    marginTop: 6,
  },

  profileCard: {
    backgroundColor: '#171720',
    borderRadius: 20,
    padding: 25,
    alignItems: 'center',
    marginBottom: 30,
  },

  avatar: {
    width: 85,
    height: 85,
    borderRadius: 43,
    backgroundColor: '#8B5CF6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },

  avatarText: {
    color: '#FFFFFF',
    fontSize: 35,
    fontWeight: '900',
  },

  name: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },

  category: {
    color: '#A78BFA',
    fontSize: 12,
    fontWeight: '800',
    marginTop: 8,
    letterSpacing: 1,
  },

  email: {
    color: '#9999A5',
    fontSize: 13,
    marginTop: 8,
  },

  sectionTitle: {
    color: '#A78BFA',
    fontSize: 13,
    fontWeight: '900',
    marginBottom: 12,
    letterSpacing: 1,
  },

  infoCard: {
    backgroundColor: '#171720',
    borderRadius: 16,
    paddingHorizontal: 18,
    marginBottom: 28,
  },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#292936',
  },

  label: {
    color: '#9999A5',
    fontSize: 14,
  },

  value: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },

  emptyText: {
    color: '#9999A5',
    fontSize: 15,
    marginTop: 15,
  },

  button: {
    backgroundColor: '#8B5CF6',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 13,
  },

  backText: {
    color: '#A78BFA',
    textAlign: 'center',
    marginTop: 25,
    fontWeight: '800',
  },

  logoutButton: {
    padding: 17,
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 35,
  },

  logoutText: {
    color: '#F87171',
    fontWeight: '900',
    fontSize: 12,
  },
});
