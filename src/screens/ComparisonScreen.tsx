
import React, { useMemo } from 'react';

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

  return parsedDate.toLocaleDateString('pt-BR');
}

function getDifference(latest: number, previous: number) {
  const difference = latest - previous;

  const percentage = previous > 0
    ? (difference / previous) * 100
    : 0;

  return {
    difference,
    percentage,
    status: difference < 0
      ? 'IMPROVED'
      : difference > 0
      ? 'SLOWER'
      : 'UNCHANGED',
    color: difference < 0
      ? '#4ADE80'
      : difference > 0
      ? '#F87171'
      : '#A1A1AA',
  };
}

function ComparisonRow({
  number,
  name,
  previousTime,
  latestTime,
}: {
  number: string;
  name: string;
  previousTime: number;
  latestTime: number;
}) {
  const result = getDifference(latestTime, previousTime);

  return (
    <View style={styles.resultCard}>
      <View style={styles.resultHeader}>
        <View style={styles.resultTitleContainer}>
          <Text style={styles.stationNumber}>{number}</Text>
          <Text style={styles.stationName}>{name}</Text>
        </View>

        <Text style={[styles.status, { color: result.color }]}>
          {result.status}
        </Text>
      </View>

      <View style={styles.timesRow}>
        <View>
          <Text style={styles.timeLabel}>PREVIOUS</Text>
          <Text style={styles.previousTime}>
            {formatTime(previousTime)}
          </Text>
        </View>

        <View>
          <Text style={styles.timeLabel}>LATEST</Text>
          <Text style={styles.latestTime}>
            {formatTime(latestTime)}
          </Text>
        </View>

        <View style={styles.differenceContainer}>
          <Text style={styles.timeLabel}>DIFFERENCE</Text>

          <Text style={[styles.difference, { color: result.color }]}>
            {result.difference > 0 ? '+' : result.difference < 0 ? '-' : ''}
            {formatTime(Math.abs(result.difference))}
          </Text>
        </View>
      </View>

      <Text style={styles.percentage}>
        {result.percentage > 0 ? '+' : ''}
        {result.percentage.toFixed(1)}% compared with previous
      </Text>
    </View>
  );
}

export default function ComparisonScreen() {
  const { workouts, loading } = useWorkout();

  const comparison = useMemo(() => {
    const completeWorkouts = workouts
      .filter(workout =>
        workout.completedStations === 8 &&
        workout.totalStations === 8 &&
        STATIONS.every(station =>
          workout.stationResults?.some(
            result =>
              result.stationName === station &&
              result.durationSeconds > 0
          )
        ) &&
        Array.from({ length: 8 }, (_, index) => index + 1).every(run =>
          workout.runResults?.some(
            result =>
              result.runNumber === run &&
              result.durationSeconds > 0
          )
        )
      )
      .sort(
        (a, b) =>
          new Date(b.date).getTime() - new Date(a.date).getTime()
      );

    if (completeWorkouts.length < 2) {
      return null;
    }

    const latest = completeWorkouts[0];
    const previous = completeWorkouts[1];

    const stationComparisons = STATIONS.map((station, index) => {
      const latestResult = latest.stationResults?.find(
        result => result.stationName === station
      );

      const previousResult = previous.stationResults?.find(
        result => result.stationName === station
      );

      return {
        name: station,
        number: String(index + 1).padStart(2, '0'),
        latestTime: latestResult?.durationSeconds ?? 0,
        previousTime: previousResult?.durationSeconds ?? 0,
      };
    });

    const runComparisons = Array.from(
      { length: 8 },
      (_, index) => {
        const runNumber = index + 1;

        const latestResult = latest.runResults?.find(
          result => result.runNumber === runNumber
        );

        const previousResult = previous.runResults?.find(
          result => result.runNumber === runNumber
        );

        return {
          name: `1 KM RUN ${runNumber}`,
          number: String(runNumber).padStart(2, '0'),
          latestTime: latestResult?.durationSeconds ?? 0,
          previousTime: previousResult?.durationSeconds ?? 0,
        };
      }
    );

    const improvements = [
      ...stationComparisons,
      ...runComparisons,
    ].filter(
      item => item.latestTime < item.previousTime
    ).length;

    const regressions = [
      ...stationComparisons,
      ...runComparisons,
    ].filter(
      item => item.latestTime > item.previousTime
    ).length;

    return {
      latest,
      previous,
      stationComparisons,
      runComparisons,
      improvements,
      regressions,
    };
  }, [workouts]);

  if (loading) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>LOADING COMPARISON...</Text>
      </View>
    );
  }

  if (!comparison) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>◎</Text>

        <Text style={styles.emptyTitle}>
          NOT ENOUGH DATA
        </Text>

        <Text style={styles.emptyDescription}>
          Complete at least two full workouts with all eight running
          splits and all eight station times recorded to compare
          your performance.
        </Text>
      </View>
    );
  }

  const {
    latest,
    previous,
    stationComparisons,
    runComparisons,
    improvements,
    regressions,
  } = comparison;

  const totalDifference =
    latest.durationSeconds - previous.durationSeconds;

  const totalResult = getDifference(
    latest.durationSeconds,
    previous.durationSeconds
  );

  const latestRunTotal = runComparisons.reduce(
    (sum, run) => sum + run.latestTime,
    0
  );

  const previousRunTotal = runComparisons.reduce(
    (sum, run) => sum + run.previousTime,
    0
  );

  const latestStationTotal = stationComparisons.reduce(
    (sum, station) => sum + station.latestTime,
    0
  );

  const previousStationTotal = stationComparisons.reduce(
    (sum, station) => sum + station.previousTime,
    0
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.headerLabel}>HYROX+ PERFORMANCE</Text>

      <Text style={styles.title}>WORKOUT COMPARISON</Text>

      <Text style={styles.description}>
        Compare your latest complete workout with your previous one.
      </Text>

      {/* WORKOUT OVERVIEW */}

      <View style={styles.workoutCards}>
        <View style={styles.workoutCard}>
          <Text style={styles.workoutLabel}>LATEST WORKOUT</Text>

          <Text style={styles.workoutDate}>
            {formatDate(latest.date)}
          </Text>

          <Text style={styles.workoutTime}>
            {formatTime(latest.durationSeconds)}
          </Text>
        </View>

        <View style={styles.workoutCard}>
          <Text style={styles.workoutLabel}>PREVIOUS WORKOUT</Text>

          <Text style={styles.workoutDate}>
            {formatDate(previous.date)}
          </Text>

          <Text style={styles.workoutTime}>
            {formatTime(previous.durationSeconds)}
          </Text>
        </View>
      </View>

      {/* SUMMARY */}

      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>
          PERFORMANCE SUMMARY
        </Text>

        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.improvementNumber}>
              {improvements}
            </Text>

            <Text style={styles.summaryLabel}>IMPROVED</Text>
          </View>

          <View style={styles.summaryItem}>
            <Text style={styles.regressionNumber}>
              {regressions}
            </Text>

            <Text style={styles.summaryLabel}>SLOWER</Text>
          </View>

          <View style={styles.summaryItem}>
            <Text style={styles.totalNumber}>16</Text>

            <Text style={styles.summaryLabel}>RESULTS</Text>
          </View>
        </View>
      </View>

      {/* TOTAL TIME */}

      <Text style={styles.sectionTitle}>
        TOTAL WORKOUT TIME
      </Text>

      <View style={styles.totalCard}>
        <Text style={styles.totalCardLabel}>
          LATEST VS PREVIOUS
        </Text>

        <Text style={[styles.totalCardDifference, { color: totalResult.color }]}>
          {totalDifference > 0 ? '+' : totalDifference < 0 ? '-' : ''}
          {formatTime(Math.abs(totalDifference))}
        </Text>

        <Text style={styles.totalCardDescription}>
          {totalDifference < 0
            ? 'Your latest workout was faster.'
            : totalDifference > 0
            ? 'Your latest workout took longer.'
            : 'Your total workout time remained the same.'}
        </Text>
      </View>

      {/* RUNNING COMPARISON */}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          RUNNING COMPARISON
        </Text>

        <Text style={styles.sectionSubtitle}>
          8 X 1 KM
        </Text>
      </View>

      <View style={styles.breakdownCard}>
        <View style={styles.breakdownRow}>
          <Text style={styles.breakdownLabel}>
            LATEST RUNNING TOTAL
          </Text>

          <Text style={styles.breakdownValue}>
            {formatTime(latestRunTotal)}
          </Text>
        </View>

        <View style={styles.breakdownRow}>
          <Text style={styles.breakdownLabel}>
            PREVIOUS RUNNING TOTAL
          </Text>

          <Text style={styles.breakdownValue}>
            {formatTime(previousRunTotal)}
          </Text>
        </View>
      </View>

      {runComparisons.map(run => (
        <ComparisonRow
          key={run.number}
          number={run.number}
          name={run.name}
          previousTime={run.previousTime}
          latestTime={run.latestTime}
        />
      ))}

      {/* STATION COMPARISON */}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          STATION COMPARISON
        </Text>

        <Text style={styles.sectionSubtitle}>
          8 STATIONS
        </Text>
      </View>

      <View style={styles.breakdownCard}>
        <View style={styles.breakdownRow}>
          <Text style={styles.breakdownLabel}>
            LATEST STATION TOTAL
          </Text>

          <Text style={styles.breakdownValue}>
            {formatTime(latestStationTotal)}
          </Text>
        </View>

        <View style={styles.breakdownRow}>
          <Text style={styles.breakdownLabel}>
            PREVIOUS STATION TOTAL
          </Text>

          <Text style={styles.breakdownValue}>
            {formatTime(previousStationTotal)}
          </Text>
        </View>
      </View>

      {stationComparisons.map(station => (
        <ComparisonRow
          key={station.name}
          number={station.number}
          name={station.name}
          previousTime={station.previousTime}
          latestTime={station.latestTime}
        />
      ))}

      {/* FOOTER */}

      <View style={styles.footerCard}>
        <Text style={styles.footerTitle}>
          YOUR NEXT CHALLENGE
        </Text>

        <Text style={styles.footerDescription}>
          Focus on the running splits and stations where your time
          increased. Keep tracking your sessions to measure your
          progress and improve your performance.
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
  emptyContainer: {
    flex: 1,
    backgroundColor: '#09090D',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  emptyIcon: {
    color: '#A855F7',
    fontSize: 55,
    marginBottom: 20,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
  },
  emptyDescription: {
    color: '#91899D',
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 20,
    marginTop: 15,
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
    fontSize: 24,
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
  workoutCards: {
    flexDirection: 'row',
    gap: 10,
  },
  workoutCard: {
    flex: 1,
    backgroundColor: '#17131F',
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#35234B',
  },
  workoutLabel: {
    color: '#A78BFA',
    fontSize: 8,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  workoutDate: {
    color: '#91899D',
    fontSize: 10,
    marginTop: 12,
  },
  workoutTime: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
    marginTop: 7,
  },
  summaryCard: {
    backgroundColor: '#211A30',
    borderRadius: 14,
    padding: 20,
    marginTop: 18,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: '#55347A',
  },
  summaryTitle: {
    color: '#C084FC',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 22,
  },
  summaryItem: {
    alignItems: 'center',
  },
  improvementNumber: {
    color: '#4ADE80',
    fontSize: 30,
    fontWeight: '900',
  },
  regressionNumber: {
    color: '#F87171',
    fontSize: 30,
    fontWeight: '900',
  },
  totalNumber: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '900',
  },
  summaryLabel: {
    color: '#A79AAF',
    fontSize: 8,
    fontWeight: 'bold',
    marginTop: 6,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 15,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 15,
  },
  sectionSubtitle: {
    color: '#A855F7',
    fontSize: 9,
    fontWeight: 'bold',
  },
  totalCard: {
    backgroundColor: '#211A30',
    borderRadius: 13,
    padding: 20,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: '#55347A',
  },
  totalCardLabel: {
    color: '#C084FC',
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  totalCardDifference: {
    fontSize: 34,
    fontWeight: '900',
    marginTop: 10,
    fontVariant: ['tabular-nums'],
  },
  totalCardDescription: {
    color: '#B5A8C7',
    fontSize: 11,
    marginTop: 7,
  },
  breakdownCard: {
    backgroundColor: '#211A30',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 5,
  },
  breakdownLabel: {
    color: '#91899D',
    fontSize: 9,
    fontWeight: 'bold',
  },
  breakdownValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  resultCard: {
    backgroundColor: '#17131F',
    borderRadius: 12,
    padding: 16,
    marginBottom: 11,
    borderWidth: 1,
    borderColor: '#29232F',
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  resultTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  stationNumber: {
    color: '#A855F7',
    fontSize: 11,
    fontWeight: '900',
  },
  stationName: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
    flexShrink: 1,
  },
  status: {
    fontSize: 8,
    fontWeight: '900',
  },
  timesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  timeLabel: {
    color: '#91899D',
    fontSize: 8,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  previousTime: {
    color: '#A1A1AA',
    fontSize: 18,
    fontWeight: '900',
    marginTop: 6,
    fontVariant: ['tabular-nums'],
  },
  latestTime: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
    marginTop: 6,
    fontVariant: ['tabular-nums'],
  },
  differenceContainer: {
    alignItems: 'flex-end',
  },
  difference: {
    fontSize: 16,
    fontWeight: '900',
    marginTop: 6,
    fontVariant: ['tabular-nums'],
  },
  percentage: {
    color: '#91899D',
    fontSize: 9,
    marginTop: 15,
  },
  footerCard: {
    backgroundColor: '#211A30',
    padding: 20,
    borderRadius: 12,
    marginTop: 15,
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
