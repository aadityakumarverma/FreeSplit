import React, { createContext, useContext, useState, useEffect } from 'react';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { showAppDialog } from '../../presentation/components/common/DialogContext';
import { apiClient, STORAGE_KEYS } from '../api/apiClient';
import { NotificationManager } from '../notifications/NotificationManager';
import { API_CONFIG } from '../../config/api.config';
import { SyncEngine } from '../sync/SyncEngine';

export interface UserProfile {
  id?: string;
  name: string;
  email: string;
  avatar: string;
}

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isGuest: boolean;
  isLoading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<boolean>;
  signOut: () => Promise<void>;
  restoreSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isAuthenticated: false,
  isGuest: true,
  isLoading: false,
  authError: null,
  signInWithGoogle: async () => false,
  signOut: async () => {},
  restoreSession: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    try {
      GoogleSignin.configure({
        webClientId: API_CONFIG.GOOGLE_WEB_CLIENT_ID,
        offlineAccess: false,
      });
    } catch (err) {
      console.warn('Google Sign-In configuration warning:', err);
    }

    restoreSession();
  }, []);

  /**
   * Restore cached user session on app launch (guest mode if none found)
   */
  const restoreSession = async () => {
    setIsLoading(true);
    try {
      const [storedUser, accessToken] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.USER_PROFILE),
        AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN),
      ]);

      if (storedUser && accessToken) {
        const parsed: UserProfile = JSON.parse(storedUser);
        setUser(parsed);
        NotificationManager.registerDeviceToken().catch(() => {});
      } else {
        setUser(null);
      }
    } catch (error) {
      console.warn('Failed to restore auth session:', error);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Google Sign-In Flow with backend authentication and guest-data migration
   */
  const signInWithGoogle = async (): Promise<boolean> => {
    setIsLoading(true);
    setAuthError(null);
    try {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const signInResult = await GoogleSignin.signIn();

      const idToken =
        signInResult.data?.idToken || (signInResult as any).idToken;
      const googlePhoto =
        signInResult.data?.user?.photo || (signInResult as any).user?.photo;

      if (!idToken) {
        throw new Error('Could not retrieve Google ID Token from Sign-In response');
      }

      // Authenticate with FreeSplit Backend
      const response = await apiClient.post('/auth/google', { idToken });
      const { user: backendUser, accessToken, refreshToken } = response.data.data;

      const resolvedId = (backendUser.id || backendUser._id)?.toString();
      const profile: UserProfile = {
        id: resolvedId,
        name: backendUser.name,
        email: backendUser.email,
        avatar:
          backendUser.avatar ||
          googlePhoto ||
          backendUser.name?.charAt(0).toUpperCase() ||
          'U',
      };

      await Promise.all([
        AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken),
        AsyncStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken),
        AsyncStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile)),
      ]);

      setUser(profile);

      // Migrate any locally created guest groups, expenses & settlements to the backend
      if (resolvedId) {
        await SyncEngine.migrateGuestDataAndSync(
          resolvedId,
          profile.name,
          profile.email,
          profile.avatar
        ).catch((syncErr) => {
          console.warn('Initial guest migration queued for retry:', syncErr);
        });
      }

      NotificationManager.registerDeviceToken().catch(() => {});
      return true;
    } catch (error: any) {
      if (
        error?.code === statusCodes.SIGN_IN_CANCELLED ||
        error?.code === statusCodes.IN_PROGRESS
      ) {
        return false;
      }

      if (error?.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        const msg = 'Google Play Services is not available or outdated on this device.';
        setAuthError(msg);
        showAppDialog({
          title: 'GOOGLE PLAY SERVICES',
          subtitle: 'AUTH // SYSTEM CHECK',
          message: msg,
          tone: 'warning',
        });
      } else {
        const msg =
          error?.response?.data?.message ||
          error?.message ||
          'Unable to sign in right now. Your local data remains safe on this device.';
        setAuthError(msg);
        showAppDialog({
          title: 'SIGN IN FAILED',
          subtitle: 'AUTH // ERROR',
          message: msg,
          tone: 'danger',
        });
      }
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Sign-Out Flow (returns to Guest / Local mode without erasing local cache)
   */
  const signOut = async () => {
    setIsLoading(true);
    try {
      await NotificationManager.unregisterDeviceToken();

      try {
        await GoogleSignin.signOut();
      } catch {
        // Ignore Google Sign-Out errors if user signed out locally
      }

      await Promise.all([
        AsyncStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN),
        AsyncStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN),
        AsyncStorage.removeItem(STORAGE_KEYS.USER_PROFILE),
        AsyncStorage.removeItem(STORAGE_KEYS.FCM_TOKEN),
      ]);

      setUser(null);
      await SyncEngine.refreshPendingCounts();
    } catch (error) {
      console.error('Sign out error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const isAuthenticated = Boolean(user?.id);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isGuest: !isAuthenticated,
        isLoading,
        authError,
        signInWithGoogle,
        signOut,
        restoreSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
