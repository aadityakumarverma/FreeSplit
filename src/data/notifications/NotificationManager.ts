import { Platform } from 'react-native';
import { showAppDialog } from '../../presentation/components/common/DialogContext';
import {
  getMessaging,
  requestPermission,
  getToken,
  onMessage,
  onTokenRefresh,
  onNotificationOpenedApp,
  getInitialNotification,
  AuthorizationStatus,
  RemoteMessage,
} from '@react-native-firebase/messaging';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiClient, STORAGE_KEYS } from '../api/apiClient';

export class NotificationManager {
  private static unsubscribeOnMessage: (() => void) | null = null;
  private static unsubscribeOnTokenRefresh: (() => void) | null = null;

  /**
   * Request user permissions for push notifications
   */
  static async requestPermission(): Promise<boolean> {
    try {
      const messaging = getMessaging();
      const authStatus = await requestPermission(messaging);
      const enabled =
        authStatus === AuthorizationStatus.AUTHORIZED ||
        authStatus === AuthorizationStatus.PROVISIONAL;

      return enabled;
    } catch (error) {
      console.warn('Push notification permission request warning:', error);
      return false;
    }
  }

  /**
   * Fetch device FCM token and register it with FreeSplit backend
   */
  static async registerDeviceToken(): Promise<string | null> {
    try {
      const hasPermission = await this.requestPermission();
      if (!hasPermission) {
        console.log('Push notification permissions not granted');
        return null;
      }

      const messaging = getMessaging();
      const fcmToken = await getToken(messaging);
      if (!fcmToken) return null;

      // Cache locally
      await AsyncStorage.setItem(STORAGE_KEYS.FCM_TOKEN, fcmToken);

      // Register with FreeSplit backend
      try {
        await apiClient.post('/users/fcm-token', {
          token: fcmToken,
          platform: Platform.OS === 'ios' ? 'ios' : 'android',
        });
        console.log('✅ FCM Device token registered with backend');
      } catch (apiErr) {
        console.log('ℹ️ FCM token cached, will sync when backend is reached');
      }

      return fcmToken;
    } catch (error) {
      console.warn('FCM token registration warning:', error);
      return null;
    }
  }

  /**
   * Unregister device FCM token upon logout
   */
  static async unregisterDeviceToken(): Promise<void> {
    try {
      const token = await AsyncStorage.getItem(STORAGE_KEYS.FCM_TOKEN);
      if (token) {
        try {
          await apiClient.delete('/users/fcm-token', { data: { token } });
        } catch (_) {}
        await AsyncStorage.removeItem(STORAGE_KEYS.FCM_TOKEN);
      }
    } catch (err) {
      console.warn('Error unregistering FCM token:', err);
    }
  }

  /**
   * Setup foreground and background notification listeners
   */
  static setupNotificationListeners(onNotificationReceived?: (remoteMessage: RemoteMessage) => void) {
    try {
      const messaging = getMessaging();

      // 1. Foreground message handler
      this.unsubscribeOnMessage = onMessage(messaging, async (remoteMessage: RemoteMessage) => {
        console.log('📩 Foreground Push Notification Received:', remoteMessage);

        if (onNotificationReceived) {
          onNotificationReceived(remoteMessage);
        } else if (remoteMessage.notification) {
          showAppDialog({
            title: remoteMessage.notification.title || 'FREESPLIT ALERT',
            subtitle: 'NOTIFICATION // LIVE',
            message: remoteMessage.notification.body || '',
            tone: 'info',
          });
        }
      });

      // 2. Token refresh listener
      this.unsubscribeOnTokenRefresh = onTokenRefresh(messaging, async (newToken: string) => {
        console.log('🔄 FCM Token refreshed:', newToken);
        await AsyncStorage.setItem(STORAGE_KEYS.FCM_TOKEN, newToken);
        try {
          await apiClient.post('/users/fcm-token', {
            token: newToken,
            platform: Platform.OS === 'ios' ? 'ios' : 'android',
          });
        } catch (_) {}
      });

      // 3. User clicked notification from background
      onNotificationOpenedApp(messaging, (remoteMessage: RemoteMessage) => {
        console.log('🔔 Notification opened from background:', remoteMessage);
      });

      // 4. User opened app from quit state via notification
      getInitialNotification(messaging).then((remoteMessage: RemoteMessage | null) => {
        if (remoteMessage) {
          console.log('🚀 App opened from quit state by notification:', remoteMessage);
        }
      });
    } catch (err) {
      console.warn('Notification listeners initialization warning:', err);
    }
  }

  /**
   * Clean up notification listeners on unmount
   */
  static cleanupListeners() {
    if (this.unsubscribeOnMessage) {
      this.unsubscribeOnMessage();
      this.unsubscribeOnMessage = null;
    }
    if (this.unsubscribeOnTokenRefresh) {
      this.unsubscribeOnTokenRefresh();
      this.unsubscribeOnTokenRefresh = null;
    }
  }
}
