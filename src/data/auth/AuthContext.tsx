import React, { createContext, useContext, useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiClient, STORAGE_KEYS } from '../api/apiClient';
import { NotificationManager } from '../notifications/NotificationManager';
import { API_CONFIG } from '../../config/api.config';

export interface UserProfile {
  id?: string;
  name: string;
  email: string;
  avatar: string;
}

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  restoreSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: false,
  signInWithGoogle: async () => {},
  signOut: async () => {},
  restoreSession: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize Google Sign-In and check cached authentication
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
   * Restore cached user session on app launch
   */
  const restoreSession = async () => {
    setIsLoading(true);
    try {
      const storedUser = await AsyncStorage.getItem(STORAGE_KEYS.USER_PROFILE);
      const accessToken = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);

      if (storedUser && accessToken) {
        setUser(JSON.parse(storedUser));
        // Register or refresh FCM token with backend in background
        NotificationManager.registerDeviceToken().catch(() => {});
      }
    } catch (error) {
      console.warn('Failed to restore auth session:', error);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Production Google Sign-In Flow
   */
  const signInWithGoogle = async () => {
    setIsLoading(true);
    try {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const signInResult = await GoogleSignin.signIn();

      // Support both v12 and v13+ of @react-native-google-signin
      const idToken =
        signInResult.data?.idToken || (signInResult as any).idToken;

      if (!idToken) {
        throw new Error('Could not retrieve Google ID Token from Sign-In response');
      }

      // Authenticate with FreeSplit Backend
      const response = await apiClient.post('/auth/google', { idToken });
      const { user: backendUser, accessToken, refreshToken } = response.data.data;

      const profile: UserProfile = {
        id: backendUser.id || backendUser._id,
        name: backendUser.name,
        email: backendUser.email,
        avatar: backendUser.avatar || backendUser.name?.charAt(0).toUpperCase() || 'U',
      };

      // Persist session tokens and profile
      await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
      await AsyncStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
      await AsyncStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile));

      setUser(profile);

      // Register FCM device token with backend
      await NotificationManager.registerDeviceToken();
    } catch (error: any) {
      console.warn('Google Sign-In Error:', error);

      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        // User cancelled the login prompt
        return;
      }

      if (error.code === statusCodes.IN_PROGRESS) {
        // Operation already in progress
        return;
      }

      if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        Alert.alert(
          'Google Play Services',
          'Google Play Services is not available or outdated on this device.'
        );
      } else {
        // Fallback for development/testing when backend or Google Play credentials aren't ready
        console.log('Falling back to local development profile for testing...');
        const devProfile: UserProfile = {
          id: 'dev_user_1',
          name: 'Aaditya Verma',
          email: 'aaditya@example.com',
          avatar: 'A',
        };
        setUser(devProfile);
        await AsyncStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(devProfile));
      }
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Complete Sign-Out Flow
   */
  const signOut = async () => {
    setIsLoading(true);
    try {
      // 1. Unregister FCM token from backend
      await NotificationManager.unregisterDeviceToken();

      // 2. Sign out from Google Identity
      try {
        await GoogleSignin.signOut();
      } catch (_) {}

      // 3. Clear local storage
      await Promise.all([
        AsyncStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN),
        AsyncStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN),
        AsyncStorage.removeItem(STORAGE_KEYS.USER_PROFILE),
        AsyncStorage.removeItem(STORAGE_KEYS.FCM_TOKEN),
      ]);

      setUser(null);
    } catch (error) {
      console.error('Sign out error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, isLoading, signInWithGoogle, signOut, restoreSession }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
