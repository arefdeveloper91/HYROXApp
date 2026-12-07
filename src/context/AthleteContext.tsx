
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';

import type { Session } from '@supabase/supabase-js';

import { supabase } from '../lib/supabase';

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
  registerAthlete: (
    data: Athlete,
    password: string
  ) => Promise<{ needsEmailConfirmation: boolean }>;
  clearAthlete: () => Promise<void>;
}

const AthleteContext = createContext<AthleteContextData>(
  {} as AthleteContextData
);

export function AthleteProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [athlete, setAthlete] = useState<Athlete | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // Recuperar sessão e acompanhar autenticação
  useEffect(() => {
    let mounted = true;

    async function loadSession() {
      try {
        const { data, error } = await supabase.auth.getSession();

        if (error) {
          throw error;
        }

        if (mounted) {
          setSession(data.session);
        }
      } catch (error) {
        console.error('Session loading error:', error);

        if (mounted) {
          setLoading(false);
        }
      }
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (mounted) {
        setSession(newSession);
      }
    });

    loadSession();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Carregar perfil do atleta autenticado
  useEffect(() => {
    let mounted = true;

    async function loadAthlete() {
      if (!session) {
        setAthlete(null);
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('name, email, weight, height, category')
          .eq('id', session.user.id)
          .maybeSingle();

        if (error) {
          throw error;
        }

        if (!mounted) return;

        if (data) {
          setAthlete({
            name: data.name ?? '',
            email: data.email ?? session.user.email ?? '',
            weight: data.weight ?? '',
            height: data.height ?? '',
            category: data.category ?? 'OPEN',
          });
        } else {
          const metadata = session.user.user_metadata ?? {};

          setAthlete({
            name: metadata.name ?? '',
            email: session.user.email ?? '',
            weight: metadata.weight ?? '',
            height: metadata.height ?? '',
            category: metadata.category ?? 'OPEN',
          });
        }
      } catch (error) {
        console.error('Error loading athlete:', error);

        if (mounted) {
          setAthlete(null);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadAthlete();

    return () => {
      mounted = false;
    };
  }, [session]);

  // Cadastro real pelo Supabase
  async function registerAthlete(
    data: Athlete,
    password: string
  ) {
    const { data: result, error } = await supabase.auth.signUp({
      email: data.email,
      password,
      options: {
        data: {
          name: data.name,
          weight: data.weight,
          height: data.height,
          category: data.category,
        },
      },
    });

    if (error) {
      throw error;
    }

    if (!result.user) {
      throw new Error('Could not create athlete account.');
    }

    if (result.session) {
      setAthlete(data);
    }

    return {
      needsEmailConfirmation: !result.session,
    };
  }

  // Encerrar sessão
  async function clearAthlete() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      throw error;
    }

    setAthlete(null);
  }

  return (
    <AthleteContext.Provider
      value={{
        athlete,
        loading,
        registerAthlete,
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
