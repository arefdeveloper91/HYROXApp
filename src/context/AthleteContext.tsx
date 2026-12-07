
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Athlete {
  name: string;
  email: string;
  weight: string;
  height: string;
  category: string;
}

interface AthleteContextData {
  athlete: Athlete | null;
  loading: boolean;
  saveAthlete: (data: Athlete) => Promise<void>;
  clearAthlete: () => Promise<void>;
}

const AthleteContext = createContext<AthleteContextData>(
  {} as AthleteContextData
);

const STORAGE_KEY = '@hyrox:athlete';

export function AthleteProvider({ children }: { children: ReactNode }) {
  const [athlete, setAthlete] = useState<Athlete | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAthlete() {
      try {
        const storedData = await AsyncStorage.getItem(STORAGE_KEY);

        if (storedData) {
          setAthlete(JSON.parse(storedData));
        }
      } catch (error) {
        console.error('Error loading athlete:', error);
      } finally {
        setLoading(false);
      }
    }

    loadAthlete();
  }, []);

  async function saveAthlete(data: Athlete) {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    setAthlete(data);
  }

  async function clearAthlete() {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setAthlete(null);
  }

  return (
    <AthleteContext.Provider
      value={{
        athlete,
        loading,
        saveAthlete,
        clearAthlete,
      }}
    >
      {children}
    </AthleteContext.Provider>
  );
}

export function useAthlete() {
  return useContext(AthleteContext);
}
