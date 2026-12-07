
import React, { useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';

import { useWorkout } from '../context/WorkoutContext';

export default function HistoryScreen({ navigation }: any) {
  const { workouts, loading } = useWorkout();

  const [expandedWorkout, setExpandedWorkout] = useState<string | null>(
    null
  );

  function formatTime(seconds: number) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    return [hours, minutes, remainingSeconds]
      .map(value => String(value).padStart(2, '0'))
      .join(':');
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  function formatDateTime(date: string) {
    return new Date(date).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  const completeWorkouts = workouts.filter(
    workout =>
      workout.completedStations === workout.totalStations &&
      workout.totalStations === 8 &&
      (workout.runResults?.length ?? 0) === 8
  );

  const averageTime =
    workouts.length > 0
      ? Math.round(
          workouts.reduce(
            (total, workout) => total + workout.durationSeconds,
            0
          ) / workouts.length
        )
      : 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <View style={styles.header}>
        <Text style={styles.logo}>
          HYROX<Text style={styles.purple}>+</Text>
        </Text>

        <Text style={styles.subtitle}>WORKOUT HISTORY</Text>
      </View>

      <Text style={styles.title}>MY TRAINING</Text>

      <Text style={styles.description}>
        Track your performance and training progress.
      </Text>

      {loading ? (
        <Text style={styles.message}>Loading workouts...</Text>
      ) : workouts.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>NO WORKOUTS YET</Text>

          <Text style={styles.emptyDescription}>
            Complete your first training session to see your results here.
          </Text>

          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('Training')}
          >
            <Text style={styles.buttonText}>START TRAINING</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <View style={styles.summaryRow}>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>TOTAL WORKOUTS</Text>

              <Text style={styles.summaryNumber}>
                {workouts.length}
              </Text>
            </View>

            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>FULL HYROX</Text>

              <Text style={styles.summaryNumber}>
                {completeWorkouts.length}
              </Text>
            </View>
          </View>

          <View style={styles.averageCard}>
            <Text style={styles.averageLabel}>AVERAGE WORKOUT TIME</Text>

            <Text style={styles.averageTime}>
              {formatTime(averageTime)}
            </Text>
          </View>

          <Text style={styles.sectionTitle}>YOUR WORKOUTS</Text>

          {workouts.map(workout => {
            const expanded = expandedWorkout === workout.id;

            const runs = workout.runResults || [];
            const stationResults = workout.stationResults || [];

            const isFullWorkout =
              workout.completedStations === 8 &&
              workout.totalStations === 8 &&
              runs.length === 8;

            return (
              <View key={workout.id} style={styles.workoutCard}>
                <View style={styles.workoutHeader}>
                  <View>
                    <Text style={styles.workoutTitle}>
                      HYROX TRAINING
                    </Text>

                    <Text style={styles.workoutDate}>
                      {formatDate(workout.date)} •{' '}
                      {formatDateTime(workout.date)}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.statusBadge,
                      isFullWorkout
                        ? styles.completeBadge
                        : styles.partialBadge,
                    ]}
                  >
                    <Text style={styles.statusText}>
                      {isFullWorkout ? 'COMPLETE' : 'SESSION'}
                    </Text>
                  </View>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>TOTAL DURATION</Text>

                  <Text style={styles.infoValue}>
                    {formatTime(workout.durationSeconds)}
                  </Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>STATIONS COMPLETED</Text>

                  <Text style={styles.infoValue}>
                    {workout.completedStations}/{workout.totalStations}
                  </Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>RUNS COMPLETED</Text>

                  <Text style={styles.infoValue}>
                    {runs.length}/8
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.detailsButton}
                  onPress={() =>
                    setExpandedWorkout(expanded ? null : workout.id)
                  }
                >
                  <Text style={styles.detailsButtonText}>
                    {expanded ? 'HIDE DETAILS' : 'VIEW DETAILS'}
                  </Text>

                  <Text style={styles.detailsArrow}>
                    {expanded ? '−' : '+'}
                  </Text>
                </TouchableOpacity>

                {expanded && (
                  <View style={styles.detailsContainer}>
                    {runs.length > 0 && (
                      <>
                        <Text style={styles.detailSectionTitle}>
                          RUNNING SPLITS
                        </Text>

                        {runs.map(run => (
                          <View
                            key={`run-${run.runNumber}`}
                            style={styles.splitRow}
                          >
                            <Text style={styles.splitName}>
                              RUN {run.runNumber} • 1 KM
                            </Text>

                            <Text style={styles.splitTime}>
                              {formatTime(run.durationSeconds)}
                            </Text>
                          </View>
                        ))}
                      </>
                    )}

                    {stationResults.length > 0 && (
                      <>
                        <Text style={styles.detailSectionTitle}>
                          STATION SPLITS
                        </Text>

                        {stationResults.map((station, index) => (
                          <View
                            key={`${station.stationName}-${index}`}
                            style={styles.splitRow}
                          >
                            <Text style={styles.splitName}>
                              {station.stationName}
                            </Text>

                            <Text style={styles.splitTime}>
                              {formatTime(station.durationSeconds)}
                            </Text>
                          </View>
                        ))}
                      </>
                    )}

                    {runs.length === 0 &&
                      stationResults.length === 0 && (
                        <Text style={styles.noDetails}>
                          Individual stage times are not available for this
                          workout.
                        </Text>
                      )}

                    {runs.length > 0 && runs.length < 8 && (
                      <Text style={styles.noDetails}>
                        This session contains {runs.length} recorded runs.
                      </Text>
                    )}
                  </View>
                )}
              </View>
            );
          })}
        </>
      )}

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.navigate('Home')}
      >
        <Text style={styles.backButtonText}>BACK TO DASHBOARD</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#09090D',
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  header: {
    paddingTop: 55,
    paddingBottom: 35,
  },
  logo: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: 2,
  },
  purple: {
    color: '#A855F7',
  },
  subtitle: {
    color: '#777783',
    fontSize: 10,
    letterSpacing: 3,
    marginTop: 5,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '900',
  },
  description: {
    color: '#888894',
    fontSize: 13,
    marginTop: 8,
    marginBottom: 25,
  },
  message: {
    color: '#FFFFFF',
    marginTop: 30,
  },
  emptyCard: {
    backgroundColor: '#15151D',
    padding: 25,
    borderRadius: 15,
    marginTop: 10,
  },
  emptyTitle: {
    color: '#C084FC',
    fontWeight: '900',
    fontSize: 16,
  },
  emptyDescription: {
    color: '#9999A5',
    lineHeight: 22,
    marginTop: 12,
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#9333EA',
    padding: 15,
    borderRadius: 9,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 15,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#17131F',
    borderColor: '#6935A0',
    borderWidth: 1,
    borderRadius: 14,
    padding: 18,
  },
  summaryLabel: {
    color: '#C084FC',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  summaryNumber: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '900',
    marginTop: 8,
  },
  averageCard: {
    backgroundColor: '#15151D',
    borderRadius: 14,
    padding: 20,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: '#292333',
  },
  averageLabel: {
    color: '#888894',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  averageTime: {
    color: '#C084FC',
    fontSize: 30,
    fontWeight: '900',
    marginTop: 8,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 15,
  },
  workoutCard: {
    backgroundColor: '#15151D',
    borderRadius: 13,
    padding: 18,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#292333',
  },
  workoutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  workoutTitle: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 14,
  },
  workoutDate: {
    color: '#888894',
    fontSize: 10,
    marginTop: 6,
  },
  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 6,
  },
  completeBadge: {
    backgroundColor: '#263A2E',
  },
  partialBadge: {
    backgroundColor: '#30253D',
  },
  statusText: {
    color: '#D8B4FE',
    fontSize: 8,
    fontWeight: '900',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  infoLabel: {
    color: '#888894',
    fontSize: 10,
    fontWeight: '800',
  },
  infoValue: {
    color: '#C084FC',
    fontSize: 12,
    fontWeight: '900',
  },
  detailsButton: {
    borderTopWidth: 1,
    borderTopColor: '#292333',
    marginTop: 18,
    paddingTop: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailsButtonText: {
    color: '#C084FC',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
  detailsArrow: {
    color: '#C084FC',
    fontSize: 22,
    fontWeight: 'bold',
  },
  detailsContainer: {
    marginTop: 18,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#292333',
  },
  detailSectionTitle: {
    color: '#A855F7',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginTop: 12,
    marginBottom: 12,
  },
  splitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#25212D',
  },
  splitName: {
    color: '#B9B2C3',
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
  },
  splitTime: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
    marginLeft: 10,
  },
  noDetails: {
    color: '#888894',
    fontSize: 11,
    lineHeight: 18,
    marginTop: 10,
  },
  backButton: {
    padding: 17,
    borderWidth: 1,
    borderColor: '#A855F7',
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 35,
  },
  backButtonText: {
    color: '#C084FC',
    fontSize: 11,
    fontWeight: '900',
  },
});
