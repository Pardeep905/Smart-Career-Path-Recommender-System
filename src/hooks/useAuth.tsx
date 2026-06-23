import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Session, User } from "@supabase/supabase-js";

type Ctx = {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
  signInDemo: (email?: string, name?: string) => void;
};
const AuthCtx = createContext<Ctx>({
  user: null,
  session: null,
  loading: true,
  signOut: async () => {},
  signInDemo: () => {},
});

const DEMO_USER_KEY = "careerai.demoUser";

const readDemoUser = () => {
  try {
    const stored = localStorage.getItem(DEMO_USER_KEY);
    if (!stored) return null;
    const parsed = JSON.parse(stored);
    return createDemoUser(parsed.email, parsed.name);
  } catch {
    localStorage.removeItem(DEMO_USER_KEY);
    return null;
  }
};

const createDemoUser = (email = "guest@careerai.local", name = "Guest User") => ({
  id: `demo-${btoa(email).replace(/=/g, "")}`,
  aud: "authenticated",
  role: "authenticated",
  email,
  user_metadata: { full_name: name },
  app_metadata: {},
  created_at: new Date().toISOString(),
}) as User;

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s); setUser(s?.user ?? null);
    });
    supabase.auth.getSession()
      .then(({ data }) => {
        setSession(data.session);
        setUser(data.session?.user ?? readDemoUser());
      })
      .catch(() => {
        setUser(readDemoUser());
      })
      .finally(() => setLoading(false));
    return () => sub.subscription.unsubscribe();
  }, []);

  const signInDemo = (email?: string, name?: string) => {
    const demo = createDemoUser(email || "guest@careerai.local", name || "Guest User");
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify({ email: demo.email, name: demo.user_metadata.full_name }));
    setUser(demo);
    setSession(null);
  };

  const signOut = async () => {
    localStorage.removeItem(DEMO_USER_KEY);
    setUser(null);
    setSession(null);
    await supabase.auth.signOut().catch(() => {});
  };
  return <AuthCtx.Provider value={{ user, session, loading, signOut, signInDemo }}>{children}</AuthCtx.Provider>;
};

export const useAuth = () => useContext(AuthCtx);
