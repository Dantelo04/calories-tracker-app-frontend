import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useMemo,
  useCallback,
  ReactNode,
} from "react";
import { AppState, AppStateStatus, Platform } from "react-native";
import * as AppleAuthentication from "expo-apple-authentication";
import { authClient } from "@/lib/auth-client";
import { getProfile, type Profile } from "@/lib/api";
import * as SplashScreen from "expo-splash-screen";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { posthog } from "@/lib/posthog";

SplashScreen.preventAutoHideAsync();

interface User {
  id: string;
  name: string;
  emailVerified: boolean;
  email: string;
  createdAt: Date;
  updatedAt: Date;
  image?: string | null;
}

interface SessionContextType {
  session: any | null;
  user: User | null;
  profile: Profile | null;
  onboardingCompleted: boolean;
  isProfileLoaded: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  isAuthenticated: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithApple: () => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  refreshSession: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  clearError: () => void;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

interface SessionProviderProps {
  children: ReactNode;
}

export const SessionProvider: React.FC<SessionProviderProps> = ({
  children,
}) => {
  const [session, setSession] = useState<any | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isProfileLoaded, setIsProfileLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    initializeSession();
  }, []);

  // Refresh session whenever the app returns to foreground (covers OAuth callback).
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);
  useEffect(() => {
    const sub = AppState.addEventListener("change", (next: AppStateStatus) => {
      const prev = appStateRef.current;
      appStateRef.current = next;
      if (prev.match(/inactive|background/) && next === "active") {
        refreshSession();
      }
    });
    return () => sub.remove();
  }, [refreshSession]);

  // Loads the user's profile (onboarding state + macro targets) from the backend.
  const loadProfile = useCallback(async () => {
    try {
      const p = await getProfile();
      setProfile(p);
    } catch (err) {
      setProfile(null);
    } finally {
      setIsProfileLoaded(true);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    setIsProfileLoaded(false);
    await loadProfile();
  }, [loadProfile]);

  const initializeSession = async () => {
    try {
      setIsLoading(true);
      const currentSession: any = await authClient.getSession();
      if (currentSession?.data) {
        setSession(currentSession.data.session);
        setUser(currentSession.data.user as User);
        await loadProfile();
      } else {
        setIsProfileLoaded(true);
      }
    } catch (err) {
      setError("errors.initSession");
      setIsProfileLoaded(true);
    } finally {
      setIsLoading(false);
      setIsInitialized(true);
      await SplashScreen.hideAsync();
    }
  };

  const refreshSession = useCallback(async () => {
    try {
      setIsLoading(true);

      let attempts = 0;
      let currentSession = null;

      while (attempts < 5) {
        const result: any = await authClient.getSession();
        if (result?.data?.session) {
          currentSession = result;
          break;
        }
        attempts++;
        await new Promise((res) => setTimeout(res, 300));
      }

      if (currentSession?.data) {
        const u = currentSession.data.user as User;
        setSession(currentSession.data.session);
        setUser(u);
        posthog.identify(u.id, {
          $set: { email: u.email, name: u.name },
          $set_once: { created_at: u.createdAt.toISOString() },
        });
        await loadProfile();
      } else {
        setSession(null);
        setUser(null);
        setProfile(null);
        setIsProfileLoaded(true);
      }
    } catch (err) {
      setError("errors.refreshSession");
    } finally {
      setIsLoading(false);
    }
  }, [loadProfile]);

  const signIn = useCallback(async (email: string, password: string) => {
    try {
      setIsLoading(true);
      setError(null);
      await SecureStore.deleteItemAsync(`${process.env.EXPO_PUBLIC_APP_SCHEME || "expotemplateapp"}_cookie`);
      await SecureStore.deleteItemAsync(`${process.env.EXPO_PUBLIC_APP_SCHEME || "expotemplateapp"}_session_data`);
      await authClient.signIn.email(
        { email, password },
        {
          onError: (err) => {
            setError(err?.error?.message || "errors.signIn");
          },
        }
      );
    } catch (err) {
      setError("errors.signInUnexpected");
    } finally {
      await refreshSession();
      setIsLoading(false);
    }
  }, [refreshSession]);

  const signInWithGoogle = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      await SecureStore.deleteItemAsync(`${process.env.EXPO_PUBLIC_APP_SCHEME || "expotemplateapp"}_cookie`);
      await SecureStore.deleteItemAsync(`${process.env.EXPO_PUBLIC_APP_SCHEME || "expotemplateapp"}_session_data`);
      await authClient.signIn.social({
        provider: "google",
        callbackURL: `${
          process.env.EXPO_PUBLIC_APP_SCHEME || "expotemplateapp"
        }://`,
      });
      posthog.capture("user_signed_in", { provider: "google" });
    } catch (err) {
      setError("errors.googleUnexpected");
    } finally {
      await refreshSession();
      setIsLoading(false);
    }
  }, [refreshSession]);

  const signInWithApple = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      await SecureStore.deleteItemAsync(`${process.env.EXPO_PUBLIC_APP_SCHEME || "expotemplateapp"}_cookie`);
      await SecureStore.deleteItemAsync(`${process.env.EXPO_PUBLIC_APP_SCHEME || "expotemplateapp"}_session_data`);

      // Native Sign In with Apple on iOS — returns an identity token we hand to
      // the backend directly (no browser redirect). Falls back to the web OAuth
      // flow on other platforms / when native is unavailable.
      if (Platform.OS === "ios" && (await AppleAuthentication.isAvailableAsync())) {
        const credential = await AppleAuthentication.signInAsync({
          requestedScopes: [
            AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
            AppleAuthentication.AppleAuthenticationScope.EMAIL,
          ],
        });
        if (!credential.identityToken) {
          throw new Error("No identity token returned from Apple");
        }
        await authClient.signIn.social({
          provider: "apple",
          idToken: { token: credential.identityToken },
        });
      } else {
        await authClient.signIn.social({
          provider: "apple",
          callbackURL: `${
            process.env.EXPO_PUBLIC_APP_SCHEME || "expotemplateapp"
          }://`,
        });
      }
      posthog.capture("user_signed_in", { provider: "apple" });
    } catch (err) {
      // User-cancelled native sheet is not an error to surface.
      if ((err as { code?: string })?.code === "ERR_REQUEST_CANCELED") {
        return;
      }
      setError("errors.appleUnexpected");
    } finally {
      await refreshSession();
      setIsLoading(false);
    }
  }, [refreshSession]);

  const signUp = useCallback(async (email: string, password: string, name: string) => {
    try {
      setIsLoading(true);
      setError(null);
      await authClient.signUp.email(
        { email, password, name },
        {
          onError: (err) => {
            setError(err?.error?.message || "errors.signUp");
          },
        }
      );
    } catch (err) {
      setError("errors.signUpUnexpected");
    } finally {
      await refreshSession();
      setIsLoading(false);
    }
  }, [refreshSession]);

  const signOut = useCallback(async () => {
    setIsLoading(true);
    posthog.capture("user_signed_out");
    try {
      await authClient.signOut();
    } catch (err) {
      // Server failed, clean up locally anyway
    } finally {
      posthog.reset();
      setSession(null);
      setUser(null);
      setProfile(null);
      setIsProfileLoaded(true);
      await SecureStore.deleteItemAsync(`${process.env.EXPO_PUBLIC_APP_SCHEME || "expotemplateapp"}_cookie`);
      await SecureStore.deleteItemAsync(`${process.env.EXPO_PUBLIC_APP_SCHEME || "expotemplateapp"}_session_data`);
      try { await AsyncStorage.clear(); } catch (_) {}
      setIsLoading(false);
    }
  }, []);

  const deleteAccount = useCallback(async () => {
    setIsLoading(true);
    try {
      await authClient.deleteUser();
    } catch (err) {
      setError("errors.deleteAccount");
    } finally {
      setSession(null);
      setUser(null);
      setProfile(null);
      setIsProfileLoaded(true);
      await SecureStore.deleteItemAsync(`${process.env.EXPO_PUBLIC_APP_SCHEME || "expotemplateapp"}_cookie`);
      await SecureStore.deleteItemAsync(`${process.env.EXPO_PUBLIC_APP_SCHEME || "expotemplateapp"}_session_data`);
      try { await AsyncStorage.clear(); } catch (_) {}
      setIsLoading(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const value: SessionContextType = useMemo(() => ({
    session,
    user,
    profile,
    onboardingCompleted: !!profile?.onboardingCompleted,
    isProfileLoaded,
    isLoading,
    isInitialized,
    isAuthenticated: !!session,
    error,
    signIn,
    signInWithGoogle,
    signInWithApple,
    signUp,
    signOut,
    deleteAccount,
    refreshSession,
    refreshProfile,
    clearError,
  }), [
    session, user, profile, isProfileLoaded, isLoading, isInitialized, error,
    signIn, signInWithGoogle, signInWithApple, signUp, signOut, deleteAccount,
    refreshSession, refreshProfile, clearError,
  ]);

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
};

export const useSession = (): SessionContextType => {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession must be used within a SessionProvider");
  }
  return context;
};

export const useUser = () => useSession().user;

export const useProfile = () => useSession().profile;

export const useAuth = () => {
  const { isAuthenticated, isLoading } = useSession();
  return { isAuthenticated, isLoading };
};
