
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

function getAthleteFallback(session: Session): Athlete {
  const metadata = session.user.user_metadata ?? {};
  const email = session.user.email ?? '';

  return {
    name: metadata.name || email.split('@')[0] || 'ATHLETE',
    email,
    weight: metadata.weight ?? '',
    height: metadata.height ?? '',
    category: metadata.category ?? 'OPEN',
  };
}

export function AthleteProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [athlete, setAthlete] = useState<Athlete | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // Recupera a sessão e acompanha login/logout
  useEffect(() => {
    let mounted = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (mounted) {
        setSession(newSession);
      }
    });

    async function loadInitialSession() {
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
          setSession(null);
          setAthlete(null);
          setLoading(false);
        }
      }
    }

    loadInitialSession();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Carrega o perfil do atleta quando existe uma sessão
  useEffect(() => {
    let mounted = true;

    async function loadAthlete() {
      if (!session) {
        setAthlete(null);
        setLoading(false);
        return;
      }

      // A sessão já está autenticada.
      // Usa os dados da conta enquanto tenta buscar o perfil.
      const fallbackAthlete = getAthleteFallback(session);

      setAthlete(fallbackAthlete);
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
            name: data.name || fallbackAthlete.name,
            email: data.email || fallbackAthlete.email,
            weight: data.weight || fallbackAthlete.weight,
            height: data.height || fallbackAthlete.height,
            category: data.category || fallbackAthlete.category,
          });
        } else {
          // Usuário criado diretamente no painel do Supabase
          // pode ainda não ter uma linha na tabela profiles.
          setAthlete(fallbackAthlete);
        }
      } catch (error) {
        console.error('Error loading athlete profile:', error);

        // Não bloqueia o Dashboard se a autenticação funcionou,
        // mas a tabela profiles não respondeu.
        if (mounted) {
          setAthlete(fallbackAthlete);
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

  // Cadastro de atleta pelo Supabase Auth
  async function registerAthlete(
    data: Athlete,
    password: string
  ): Promise<{ needsEmailConfirmation: boolean }> {
    const { data: result, error } = await supabase.auth.signUp({
      email: data.email.trim().toLowerCase(),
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
      setSession(result.session);
      setAthlete(data);
    }

    return {
      needsEmailConfirmation: !result.session,
    };
  }

  // Encerrar sessão do usuário
  async function clearAthlete() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      throw error;
    }

    setSession(null);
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
