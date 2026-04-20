import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { supabase, supabaseConfigError } from '../supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(supabase));

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return undefined;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const failIfMissingSupabase = () => {
    const error = new Error(supabaseConfigError || 'Supabase configuration is missing.');
    error.code = 'auth/configuration-missing';
    throw error;
  };

  const value = useMemo(() => ({
    user,
    loading,
    configError: supabaseConfigError,
    login: async (email, password) => {
      if (!supabase) failIfMissingSupabase();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        const err = new Error(error.message);
        err.code = error.code;
        err.status = error.status;
        throw err;
      }
    },
    signup: async (email, password) => {
      if (!supabase) failIfMissingSupabase();
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) {
        const err = new Error(error.message);
        err.code = error.code;
        err.status = error.status;
        throw err;
      }
    },
    logout: async () => {
      if (!supabase) return;
      await supabase.auth.signOut();
    },
  }), [loading, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
