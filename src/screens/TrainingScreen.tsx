
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';

import {
  useWorkout,
  StationResult,
  RunResult,
} from '../context/WorkoutContext';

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

const stages = [
  { name: '1 KM RUN', type: 'run' },
  { name: 'Ski Erg', type: 'station' },
  { name: '1 KM RUN', type: 'run' },
  { name: 'Sled Push', type: 'station' },
  { name: '1 KM RUN', type: 'run' },
  { name: 'Sled Pull', type: 'station' },
  { name: '1 KM RUN', type: 'run' },
  { name: 'Burpee Broad Jump', type: 'station' },
  { name: '1 KM RUN', type: 'run' },
  { name: 'Rowing', type: 'station' },
  { name: '1 KM RUN', type: 'run' },
  { name: 'Farmers Carry', type: 'station' },
  { name: '1 KM RUN', type: 'run' },
  { name: 'Sandbag Lunges', type: 'station' },
  { name: '1 KM RUN', type: 'run' },
  { name: 'Wall Balls', type: 'station' },
] as const;

export default function TrainingScreen({ navigation }: any) {
  const { saveWorkout } = useWorkout();

  const [seconds, setSeconds] = useState(0);
  const [stageSeconds, setStageSeconds] = useState(0);
  const [currentStage, setCurrentStage] = useState(0);

  const [isRunning, setIsRunning] = useState(false);

  const [stationResults, setStationResults] = useState<StationResult[]>([]);
  const [runResults, setRunResults] = useState<RunResult[]>([]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;

    if (isRunning) {
      interval = setInterval(() => {
        setSeconds(previous => previous + 1);
        setStageSeconds(previous => previous + 1);
      }, 1000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isRunning]);

  function formatTime(totalSeconds: number) {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    if (hours > 0) {
      return [hours, minutes, secs]
        .map(value => String(value).padStart(2, '0'))
        .join(':');
    }

    return [minutes, secs]
      .map(value => String(value).padStart(2, '0'))
      .join(':');
  }

  function startWorkout() {
    setIsRunning(true);
  }

  function pauseWorkout() {
    setIsRunning(false);
  }

  function resetWorkout() {
    Alert.alert(
      'Reset Workout',
      'Are you sure you want to reset this training session?',
      [
        {
          text: 'CANCEL',
          style: 'cancel',
        },
        {
          text: 'RESET',
          style: 'destructive',
          onPress: () => {
            setIsRunning(false);
            setSeconds(0);
            setStageSeconds(0);
            setCurrentStage(0);
            setStationResults([]);
            setRunResults([]);
          },
        },
      ]
    );
  }

  async function completeStage() {
    if (!isRunning) {
      Alert.alert(
        'Workout paused',
        'Start the timer before completing this stage.'
      );
      return;
    }

    const stage = stages[currentStage];

    const updatedStations = [...stationResults];
    const updatedRuns = [...runResults];

    if (stage.type === 'run') {
      const runNumber = updatedRuns.length + 1;

      updatedRuns.push({
        runNumber,
        durationSeconds: stageSeconds,
      });
    } else {
      updatedStations.push({
        stationName: stage.name,
        durationSeconds: stageSeconds,
      });
    }

    setStationResults(updatedStations);
    setRunResults(updatedRuns);
    setStageSeconds(0);

    if (currentStage < stages.length - 1) {
      setCurrentStage(previous => previous + 1);
      return;
    }

    setIsRunning(false);

    try {
      await saveWorkout(
        seconds,
        stations.length,
        stations.length,
        updatedStations,
        updatedRuns
      );

      Alert.alert(
        'Workout Completed!',
        'Your eight runs, eight stations and total time have been saved.',
        [
          {
            text: 'VIEW HISTORY',
            onPress: () => navigation.replace('History'),
          },
          {
            text: 'DASHBOARD',
            onPress: () => navigation.popToTop(),
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        'Save error',
        'Your workout could not be saved. Please try again.'
      );
    }
  }

  const progress = (currentStage / stages.length) * 100;
  const current = stages[currentStage];
  const completedCount = currentStage;

  const completedRuns = runResults.length;
  const completedStations = stationResults.length;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.headerLabel}>HYROX+ PERFORMANCE</Text>

      <Text style={styles.title}>TRAINING SESSION</Text>

      <View style={styles.timerCard}>
        <Text style={styles.timerLabel}>TOTAL WORKOUT TIME</Text>

        <Text style={styles.timer}>
          {formatTime(seconds)}
        </Text>

        <View style={styles.timerDivider} />

        <Text style={styles.stationTimerLabel}>
          CURRENT STAGE TIME
        </Text>

        <Text style={styles.stationTimer}>
          {formatTime(stageSeconds)}
        </Text>

        <Text style={styles.currentStageLabel}>
          {current.name}
        </Text>

        <Text style={styles.timerStatus}>
          {isRunning
            ? '● TRAINING IN PROGRESS'
            : '○ TIMER PAUSED'}
        </Text>
      </View>

      <View style={styles.controls}>
        {!isRunning ? (
          <TouchableOpacity
            style={styles.startButton}
            onPress={startWorkout}
          >
            <Text style={styles.startButtonText}>
              {seconds === 0 ? 'START WORKOUT' : 'RESUME WORKOUT'}
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.pauseButton}
            onPress={pauseWorkout}
          >
            <Text style={styles.pauseButtonText}>PAUSE</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.resetButton}
          onPress={resetWorkout}
        >
          <Text style={styles.resetButtonText}>RESET</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryNumber}>
            {completedRuns}/8
          </Text>
          <Text style={styles.summaryLabel}>RUNS</Text>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryNumber}>
            {completedStations}/8
          </Text>
          <Text style={styles.summaryLabel}>STATIONS</Text>
        </View>
      </View>

      <View style={styles.progressHeader}>
        <Text style={styles.sectionTitle}>YOUR PROGRESS</Text>

        <Text style={styles.progressText}>
          {completedCount} / {stages.length}
        </Text>
      </View>

      <View style={styles.progressBackground}>
        <View
          style={[
            styles.progressFill,
            { width: `${progress}%` },
          ]}
        />
      </View>

      <Text style={styles.sectionTitle}>HYROX RACE SEQUENCE</Text>

      <View style={styles.stationList}>
        {stages.map((stage, index) => {
          const completed = index < currentStage;
          const active = index === currentStage;

          const isRun = stage.type === 'run';

          let savedTime = 0;

          if (completed) {
            if (isRun) {
              const runIndex = Math.floor(index / 2);
              savedTime =
                runResults[runIndex]?.durationSeconds || 0;
            } else {
              const stationIndex = Math.floor(index / 2);
              savedTime =
                stationResults[stationIndex]?.durationSeconds || 0;
            }
          }

          return (
            <View
              key={`${stage.name}-${index}`}
              style={[
                styles.stationCard,
                active && styles.activeStation,
                completed && styles.completedStation,
              ]}
            >
              <View style={styles.stationLeft}>
                <Text
                  style={[
                    styles.stationNumber,
                    active && styles.activeText,
                    completed && styles.completedText,
                  ]}
                >
                  {String(index + 1).padStart(2, '0')}
                </Text>

                <View>
                  <Text
                    style={[
                      styles.stationName,
                      active && styles.activeText,
                      completed && styles.completedText,
                    ]}
                  >
                    {stage.name}
                  </Text>

                  <Text style={styles.stationStatus}>
                    {completed
                      ? 'COMPLETED'
                      : active
                      ? 'CURRENT STAGE'
                      : isRun
                      ? 'UPCOMING RUN'
                      : 'UPCOMING STATION'}
                  </Text>
                </View>
              </View>

              <View style={styles.stationRight}>
                {completed ? (
                  <Text style={styles.stationResult}>
                    {formatTime(savedTime)}
                  </Text>
                ) : active ? (
                  <Text style={styles.stationLiveTime}>
                    {formatTime(stageSeconds)}
                  </Text>
                ) : (
                  <Text style={styles.pendingTime}>--:--</Text>
                )}
              </View>
            </View>
          );
        })}
      </View>

      <View style={styles.completionContainer}>
        <Text style={styles.completionTitle}>
          COMPLETE CURRENT STAGE
        </Text>

        <Text style={styles.completionDescription}>
          {current.type === 'run'
            ? 'Finish your 1 km run and save its individual time.'
            : 'Finish the current station and save its individual time.'}
        </Text>

        <TouchableOpacity
          style={[
            styles.completeButton,
            !isRunning && styles.disabledButton,
          ]}
          onPress={completeStage}
          disabled={!isRunning}
        >
          <Text style={styles.completeButtonText}>
            {currentStage === stages.length - 1
              ? 'FINISH WORKOUT'
              : 'COMPLETE STAGE'}
          </Text>
        </TouchableOpacity>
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
    marginBottom: 25,
  },
  timerCard: {
    backgroundColor: '#17131F',
    borderRadius: 18,
    padding: 25,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#35234B',
  },
  timerLabel: {
    color: '#A78BFA',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  timer: {
    color: '#FFFFFF',
    fontSize: 55,
    fontWeight: '900',
    marginTop: 12,
    fontVariant: ['tabular-nums'],
  },
  timerDivider: {
    height: 1,
    backgroundColor: '#35234B',
    width: '100%',
    marginVertical: 20,
  },
  stationTimerLabel: {
    color: '#9992A5',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  stationTimer: {
    color: '#C084FC',
    fontSize: 34,
    fontWeight: '900',
    marginTop: 8,
    fontVariant: ['tabular-nums'],
  },
  currentStageLabel: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 8,
  },
  timerStatus: {
    color: '#A78BFA',
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: 15,
  },
  controls: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
    marginBottom: 25,
  },
  startButton: {
    flex: 1,
    backgroundColor: '#9333EA',
    padding: 17,
    borderRadius: 10,
    alignItems: 'center',
  },
  startButtonText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 12,
  },
  pauseButton: {
    flex: 1,
    backgroundColor: '#A855F7',
    padding: 17,
    borderRadius: 10,
    alignItems: 'center',
  },
  pauseButtonText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 12,
  },
  resetButton: {
    backgroundColor: '#29232F',
    padding: 17,
    borderRadius: 10,
    alignItems: 'center',
    minWidth: 90,
  },
  resetButtonText: {
    color: '#D8B4FE',
    fontWeight: 'bold',
    fontSize: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 30,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#17131F',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#35234B',
  },
  summaryNumber: {
    color: '#C084FC',
    fontSize: 23,
    fontWeight: '900',
  },
  summaryLabel: {
    color: '#9992A5',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginTop: 6,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 15,
  },
  progressText: {
    color: '#C084FC',
    fontWeight: 'bold',
    fontSize: 12,
  },
  progressBackground: {
    height: 8,
    backgroundColor: '#29232F',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 30,
  },
  progressFill: {
    height: 8,
    backgroundColor: '#A855F7',
    borderRadius: 10,
  },
  stationList: {
    gap: 10,
  },
  stationCard: {
    backgroundColor: '#17131F',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#29232F',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  activeStation: {
    backgroundColor: '#211A30',
    borderColor: '#9333EA',
  },
  completedStation: {
    borderColor: '#55347A',
  },
  stationLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    flex: 1,
  },
  stationNumber: {
    color: '#777080',
    fontSize: 13,
    fontWeight: '900',
  },
  stationName: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  stationStatus: {
    color: '#81798D',
    fontSize: 9,
    marginTop: 5,
    letterSpacing: 1,
  },
  activeText: {
    color: '#C084FC',
  },
  completedText: {
    color: '#D8B4FE',
  },
  stationRight: {
    alignItems: 'flex-end',
    marginLeft: 8,
  },
  stationResult: {
    color: '#C084FC',
    fontWeight: '900',
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  stationLiveTime: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  pendingTime: {
    color: '#66606F',
    fontSize: 12,
  },
  completionContainer: {
    backgroundColor: '#17131F',
    padding: 20,
    borderRadius: 14,
    marginTop: 25,
    borderWidth: 1,
    borderColor: '#35234B',
  },
  completionTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  completionDescription: {
    color: '#91899D',
    fontSize: 11,
    lineHeight: 18,
    marginTop: 8,
    marginBottom: 18,
  },
  completeButton: {
    backgroundColor: '#9333EA',
    padding: 17,
    borderRadius: 10,
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.4,
  },
  completeButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
  },
  footer: {
    color: '#55505E',
    textAlign: 'center',
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 30,
  },
});
