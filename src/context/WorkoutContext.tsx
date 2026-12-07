
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface StationResult {
  stationName: string;
  durationSeconds: number;
}

export interface RunResult {
  runNumber: number;
  durationSeconds: number;
}

export interface Workout {
  id: string;
  date: string;
  durationSeconds: number;
  completedStations: number;
  totalStations: number;
  stationResults?: StationResult[];
  runResults?: RunResult[];
}

interface WorkoutContextData {
  workouts: Workout[];
  loading: boolean;
  saveWorkout: (
    durationSeconds: number,
    completedStations: number,
    totalStations: number,
    stationResults?: StationResult[],
    runResults?: RunResult[]
  ) => Promise<void>;
  clearWorkoutHistory: () => Promise<void>;
}

const WorkoutContext = createContext<WorkoutContextData>(
  {} as WorkoutContextData
);

const STORAGE_KEY = '@hyrox:workouts';

export function WorkoutProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWorkouts();
  }, []);

  async function loadWorkouts() {
    try {
      const storedWorkouts = await AsyncStorage.getItem(STORAGE_KEY);

      if (storedWorkouts) {
        setWorkouts(JSON.parse(storedWorkouts));
      }
    } catch (error) {
      console.log('Error loading workouts:', error);
    } finally {
      setLoading(false);
    }
  }

  async function saveWorkout(
    durationSeconds: number,
    completedStations: number,
    totalStations: number,
    stationResults: StationResult[] = [],
    runResults: RunResult[] = []
  ) {
    const newWorkout: Workout = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      durationSeconds,
      completedStations,
      totalStations,
      stationResults,
      runResults,
    };

    const updatedWorkouts = [newWorkout, ...workouts];

    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updatedWorkouts)
    );

    setWorkouts(updatedWorkouts);
  }

  async function clearWorkoutHistory() {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setWorkouts([]);
  }

  return (
    <WorkoutContext.Provider
      value={{
        workouts,
        loading,
        saveWorkout,
        clearWorkoutHistory,
      }}
    >
      {children}
    </WorkoutContext.Provider>
  );
}

export function useWorkout() {
  return useContext(WorkoutContext);
}
