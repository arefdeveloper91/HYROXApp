
import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';

import { useWorkout } from '../context/WorkoutContext';

const STATIONS = [
  'Ski Erg',
  'Sled Push',
  'Sled Pull',
  'Burpee Broad Jump',
  'Rowing',
  'Farmers Carry',
  'Sandbag Lunges',
  'Wall Balls',
];

function formatTime(seconds: number) {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(safeSeconds / 60);
  const remainingSeconds = safeSeconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(
    remainingSeconds
  ).padStart(2, '0')}`;
}

function formatDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'DATE UNAVAILABLE';
  }

  return parsedDate.toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).toUpperCase();
}

export default function AnalyticsScreen() {
  const { workouts, loading } = useWorkout();

  // Running statistics
  const runResults = workouts.flatMap(workout =>
    (workout.runResults || []).map(result => result.durationSeconds)
  );

  const totalRunTime = runResults.reduce(
    (sum, time) => sum + time,
    0
  );

  const averageRunTime = runResults.length > 0
    ? Math.round(totalRunTime / runResults.length)
    : 0;

  const bestRunTime = runResults.length > 0
    ? Math.min(...runResults)
    : 0;

  // Individual station statistics
  const stationStats = STATIONS.map(station => {
    const results = workouts.flatMap(workout =>
      (workout.stationResults || [])
        .filter(result => result.stationName === station)
        .map(result => result.durationSeconds)
    );

    const total = results.reduce((sum, time) => sum + time, 0);

    return {
      name: station,
      attempts: results.length,
      average: results.length > 0
        ? Math.round(total / results.length)
        : 0,
      best: results.length > 0
        ? Math.min(...results)
        : 0,
    };
  });

  const totalStationRecords = stationStats.reduce(
    (sum, station) => sum + station.attempts,
    0
  );

  const stationsWithRecords = stationStats.filter(
    station => station.attempts > 0
  );

  // Only workouts with all 8 runs and all 8 stations
  // are included in performance evolution.
  const completeWorkouts = workouts
    .filter(workout =>
      workout.completedStations === 8 &&
      workout.totalStations === 8 &&
      (workout.stationResults?.length ?? 0) === 8 &&
      (workout.runResults?.length ?? 0) === 8
    )
    .sort(
      (a, b) =>
        new Date(b.date).getTime() - new Date(a.date).getTime()
    )
    .slice(0, 3);

  const evolutionData = completeWorkouts.map(workout => {
    const runTotal = (workout.runResults || []).reduce(
      (sum, result) => sum + result.durationSeconds,
      0
    );

    const stationTotal = (workout.stationResults || []).reduce(
      (sum, result) => sum + result.durationSeconds,
      0
    );

    return {
      id: workout.id,
      date: workout.date,
      duration: workout.durationSeconds,
      averageRun: Math.round(runTotal / 8),
      stationTotal,
    };
  });

  const latestWorkout = evolutionData[0];
  const previousWorkout = evolutionData[1];

  const durationDifference = latestWorkout && previousWorkout
    ? latestWorkout.duration - previousWorkout.duration
    : null;

  if (loading) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>LOADING ANALYTICS...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.headerLabel}>HYROX+ PERFORMANCE</Text>

      <Text style={styles.title}>ATHLETE ANALYTICS</Text>

      <Text style={styles.description}>
        Analyze your running, station performance and training evolution.
      </Text>

      {/* OVERVIEW */}

      <View style={styles.overviewCard}>
        <Text style={styles.cardLabel}>TOTAL STATION RECORDS</Text>

        <Text style={styles.bigNumber}>
          {totalStationRecords}
        </Text>

        <Text style={styles.cardDescription}>
          Individual station times recorded
        </Text>
      </View>

      <View style={styles.overviewRow}>
        <View style={styles.smallCard}>
          <Text style={styles.smallCardLabel}>TOTAL WORKOUTS</Text>

          <Text style={styles.smallCardNumber}>
            {workouts.length}
          </Text>
        </View>

        <View style={styles.smallCard}>
          <Text style={styles.smallCardLabel}>TRACKED STATIONS</Text>

          <Text style={styles.smallCardNumber}>
            {stationsWithRecords.length}/8
          </Text>
        </View>
      </View>

      {/* RUNNING PERFORMANCE */}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          RUNNING PERFORMANCE
        </Text>

        <Text style={styles.sectionSubtitle}>
          1 KM SPLITS
        </Text>
      </View>

      <View style={styles.runningCard}>
        <View style={styles.runningMain}>
          <Text style={styles.runningLabel}>
            AVERAGE 1 KM TIME
          </Text>

          <Text style={styles.runningAverage}>
            {runResults.length > 0
              ? formatTime(averageRunTime)
              : '--:--'}
          </Text>
        </View>

        <View style={styles.runningDivider} />

        <View style={styles.runningBottom}>
          <View>
            <Text style={styles.timeLabel}>BEST 1 KM</Text>

            <Text style={styles.bestTime}>
              {runResults.length > 0
                ? formatTime(bestRunTime)
                : '--:--'}
            </Text>
          </View>

          <View style={styles.averageContainer}>
            <Text style={styles.timeLabel}>RUN RECORDS</Text>

            <Text style={styles.averageTime}>
              {runResults.length}
            </Text>
          </View>
        </View>

        {runResults.length === 0 && (
          <Text style={styles.noRecord}>
            Complete a training session to record your running times.
          </Text>
        )}
      </View>

      {/* STATION PERFORMANCE */}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          STATION PERFORMANCE
        </Text>

        <Text style={styles.sectionSubtitle}>
          BEST TIMES
        </Text>
      </View>

      {stationStats.map((station, index) => {
        const progress = station.attempts > 0
          ? Math.min(
              (station.best / Math.max(station.average, 1)) * 100,
              100
            )
          : 0;

        return (
          <View key={station.name} style={styles.stationCard}>
            <View style={styles.stationHeader}>
              <View style={styles.stationTitleContainer}>
                <Text style={styles.stationNumber}>
                  {String(index + 1).padStart(2, '0')}
                </Text>

                <Text style={styles.stationName}>
                  {station.name}
                </Text>
              </View>

              <Text style={styles.attempts}>
                {station.attempts}{' '}
                {station.attempts === 1 ? 'RECORD' : 'RECORDS'}
              </Text>
            </View>

            {station.attempts > 0 ? (
              <>
                <View style={styles.timesRow}>
                  <View>
                    <Text style={styles.timeLabel}>
                      PERSONAL BEST
                    </Text>

                    <Text style={styles.bestTime}>
                      {formatTime(station.best)}
                    </Text>
                  </View>

                  <View style={styles.averageContainer}>
                    <Text style={styles.timeLabel}>
                      AVERAGE TIME
                    </Text>

                    <Text style={styles.averageTime}>
                      {formatTime(station.average)}
                    </Text>
                  </View>
                </View>

                <View style={styles.barBackground}>
                  <View
                    style={[
                      styles.barFill,
                      { width: `${progress}%` },
                    ]}
                  />
                </View>
              </>
            ) : (
              <Text style={styles.noRecord}>
                No time recorded for this station yet.
              </Text>
            )}
          </View>
        );
      })}

      {/* PERFORMANCE EVOLUTION */}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          PERFORMANCE EVOLUTION
        </Text>

        <Text style={styles.sectionSubtitle}>
          LAST 3 WORKOUTS
        </Text>
      </View>

      {evolutionData.length > 0 ? (
        <View style={styles.evolutionCard}>
          <Text style={styles.evolutionDescription}>
            Your latest complete HYROX workouts.
          </Text>

          {evolutionData.map((workout, index) => (
            <View key={workout.id} style={styles.evolutionItem}>
              <View style={styles.evolutionHeader}>
                <View>
                  <Text style={styles.evolutionNumber}>
                    WORKOUT {index + 1}
                  </Text>

                  <Text style={styles.evolutionDate}>
                    {formatDate(workout.date)}
                  </Text>
                </View>

                <Text style={styles.evolutionDuration}>
                  {formatTime(workout.duration)}
                </Text>
              </View>

              <View style={styles.evolutionStats}>
                <View>
                  <Text style={styles.evolutionStatLabel}>
                    AVG. 1 KM RUN
                  </Text>

                  <Text style={styles.evolutionStatValue}>
                    {formatTime(workout.averageRun)}
                  </Text>
                </View>

                <View style={styles.averageContainer}>
                  <Text style={styles.evolutionStatLabel}>
                    STATION TIME
                  </Text>

                  <Text style={styles.evolutionStatValue}>
                    {formatTime(workout.stationTotal)}
                  </Text>
                </View>
              </View>
            </View>
          ))}

          {durationDifference !== null && (
            <View style={styles.comparisonBox}>
              <Text style={styles.comparisonLabel}>
                LATEST VS PREVIOUS WORKOUT
              </Text>

              <Text
                style={[
                  styles.comparisonValue,
                  durationDifference < 0
                    ? styles.improvement
                    : durationDifference > 0
                    ? styles.regression
                    : null,
                ]}
              >
                {durationDifference === 0
                  ? 'SAME TOTAL TIME'
                  : durationDifference < 0
                  ? `${formatTime(Math.abs(durationDifference))} FASTER`
                  : `${formatTime(durationDifference)} SLOWER`}
              </Text>

              <Text style={styles.comparisonDescription}>
                {durationDifference === 0
                  ? 'Your total time remained the same.'
                  : durationDifference < 0
                  ? 'Your latest complete workout was faster.'
                  : 'Your latest complete workout took longer.'}
              </Text>
            </View>
          )}
        </View>
      ) : (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>
            NOT ENOUGH COMPLETE WORKOUTS
          </Text>

          <Text style={styles.emptyDescription}>
            Complete all 8 runs and 8 stations in a workout to start
            tracking your performance evolution.
          </Text>
        </View>
      )}

      {/* FOOTER */}

      <View style={styles.footerCard}>
        <Text style={styles.footerTitle}>
          KEEP IMPROVING
        </Text>

        <Text style={styles.footerDescription}>
          Every workout gives you more data to understand your
          performance. Keep training and watch your personal records
          evolve.
        </Text>
      </View>

      <Text style={styles.footer}>
        HYROX+ ATHLETE PERFORMANCE SYSTEM
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#09090D',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    backgroundColor: '#09090D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#C084FC',
    fontWeight: 'bold',
  },
  headerLabel: {
    color: '#A855F7',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 3,
    marginTop: 10,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '900',
    marginTop: 8,
  },
  description: {
    color: '#91899D',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 10,
    marginBottom: 25,
  },
  overviewCard: {
    backgroundColor: '#211A30',
    borderRadius: 15,
    padding: 22,
    borderWidth: 1,
    borderColor: '#55347A',
  },
  cardLabel: {
    color: '#C084FC',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  bigNumber: {
    color: '#FFFFFF',
    fontSize: 45,
    fontWeight: '900',
    marginTop: 8,
  },
  cardDescription: {
    color: '#B5A8C7',
    fontSize: 11,
    marginTop: 5,
  },
  overviewRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
    marginBottom: 30,
  },
  smallCard: {
    flex: 1,
    backgroundColor: '#17131F',
    borderRadius: 12,
    padding: 17,
    borderWidth: 1,
    borderColor: '#29232F',
  },
  smallCardLabel: {
    color: '#91899D',
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  smallCardNumber: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '900',
    marginTop: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    marginTop: 5,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 15,
  },
  sectionSubtitle: {
    color: '#A855F7',
    fontSize: 9,
    fontWeight: 'bold',
  },
  runningCard: {
    backgroundColor: '#17131F',
    borderRadius: 13,
    padding: 20,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: '#55347A',
  },
  runningMain: {
    alignItems: 'center',
  },
  runningLabel: {
    color: '#C084FC',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  runningAverage: {
    color: '#FFFFFF',
    fontSize: 42,
    fontWeight: '900',
    marginTop: 8,
    fontVariant: ['tabular-nums'],
  },
  runningDivider: {
    height: 1,
    backgroundColor: '#30283A',
    marginVertical: 18,
  },
  runningBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  averageContainer: {
    alignItems: 'flex-end',
  },
  timeLabel: {
    color: '#91899D',
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  bestTime: {
    color: '#C084FC',
    fontSize: 23,
    fontWeight: '900',
    marginTop: 6,
    fontVariant: ['tabular-nums'],
  },
  averageTime: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '900',
    marginTop: 6,
    fontVariant: ['tabular-nums'],
  },
  stationCard: {
    backgroundColor: '#17131F',
    borderRadius: 12,
    padding: 17,
    marginBottom: 11,
    borderWidth: 1,
    borderColor: '#29232F',
  },
  stationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stationTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  stationNumber: {
    color: '#A855F7',
    fontSize: 12,
    fontWeight: '900',
  },
  stationName: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    flexShrink: 1,
  },
  attempts: {
    color: '#91899D',
    fontSize: 8,
    fontWeight: 'bold',
  },
  timesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  barBackground: {
    height: 5,
    backgroundColor: '#30283A',
    borderRadius: 5,
    marginTop: 18,
    overflow: 'hidden',
  },
  barFill: {
    height: 5,
    backgroundColor: '#A855F7',
    borderRadius: 5,
  },
  noRecord: {
    color: '#777080',
    fontSize: 11,
    marginTop: 15,
  },
  emptyCard: {
    backgroundColor: '#17131F',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 13,
  },
  emptyDescription: {
    color: '#91899D',
    fontSize: 11,
    marginTop: 8,
    lineHeight: 18,
  },
  evolutionCard: {
    backgroundColor: '#17131F',
    borderRadius: 13,
    padding: 17,
    borderWidth: 1,
    borderColor: '#29232F',
  },
  evolutionDescription: {
    color: '#91899D',
    fontSize: 11,
    marginBottom: 8,
  },
  evolutionItem: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#30283A',
  },
  evolutionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  evolutionNumber: {
    color: '#C084FC',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  evolutionDate: {
    color: '#91899D',
    fontSize: 10,
    marginTop: 5,
  },
  evolutionDuration: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  evolutionStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
  },
  evolutionStatLabel: {
    color: '#777080',
    fontSize: 8,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  evolutionStatValue: {
    color: '#C084FC',
    fontSize: 16,
    fontWeight: '900',
    marginTop: 5,
    fontVariant: ['tabular-nums'],
  },
  comparisonBox: {
    backgroundColor: '#211A30',
    padding: 15,
    borderRadius: 10,
    marginTop: 17,
  },
  comparisonLabel: {
    color: '#B5A8C7',
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  comparisonValue: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '900',
    marginTop: 8,
  },
  improvement: {
    color: '#4ADE80',
  },
  regression: {
    color: '#F87171',
  },
  comparisonDescription: {
    color: '#91899D',
    fontSize: 10,
    marginTop: 5,
  },
  footerCard: {
    backgroundColor: '#211A30',
    padding: 20,
    borderRadius: 12,
    marginTop: 20,
  },
  footerTitle: {
    color: '#C084FC',
    fontSize: 12,
    fontWeight: '900',
  },
  footerDescription: {
    color: '#B5A8C7',
    fontSize: 11,
    lineHeight: 19,
    marginTop: 9,
  },
  footer: {
    color: '#55505E',
    textAlign: 'center',
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 30,
  },
});
