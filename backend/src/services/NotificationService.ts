import { getMessaging } from '../config/firebase';
import { User } from '../models/User';

export interface PushNotificationPayload {
  recipientUserIds: string[];
  title: string;
  body: string;
  data?: Record<string, string>;
}

export class NotificationService {
  /**
   * Save or update an FCM token for a user
   */
  static async registerDeviceToken(userId: string, token: string, platform: 'android' | 'ios') {
    // Remove token if it was registered to any user previously (avoid duplicate device pushes)
    await User.updateMany(
      { 'deviceTokens.token': token },
      { $pull: { deviceTokens: { token } } }
    );

    // Add token to the current user
    await User.findByIdAndUpdate(userId, {
      $push: {
        deviceTokens: { token, platform, updatedAt: new Date() },
      },
    });
  }

  /**
   * Unregister an FCM token (e.g. on user logout)
   */
  static async unregisterDeviceToken(userId: string, token: string) {
    await User.findByIdAndUpdate(userId, {
      $pull: { deviceTokens: { token } },
    });
  }

  /**
   * Send multicast push notifications to multiple users with auto-pruning of stale tokens
   */
  static async sendMulticast({ recipientUserIds, title, body, data = {} }: PushNotificationPayload) {
    if (!recipientUserIds || recipientUserIds.length === 0) return;

    const messaging = getMessaging();

    // Dev/Mock fallback if Firebase Admin credentials are not yet supplied
    if (!messaging) {
      console.log('🔔 [DEV-PUSH-NOTIFY] Multicast simulated:');
      console.log(`   Recipients: ${recipientUserIds.join(', ')}`);
      console.log(`   Title: ${title} | Body: ${body}`);
      console.log(`   Data:`, data);
      return;
    }

    try {
      const users = await User.find(
        { _id: { $in: recipientUserIds } },
        { deviceTokens: 1 }
      ).lean();

      const tokens: string[] = [];
      users.forEach((u) => {
        u.deviceTokens?.forEach((dt) => {
          if (dt.token) tokens.push(dt.token);
        });
      });

      if (tokens.length === 0) {
        console.log('ℹ️ No active FCM tokens found for recipients');
        return;
      }

      const response = await messaging.sendEachForMulticast({
        notification: { title, body },
        data,
        tokens,
      });

      console.log(`✅ FCM Sent: ${response.successCount} success, ${response.failureCount} failed`);

      // Detect expired or uninstalled tokens to keep DB clean
      const staleTokens: string[] = [];
      response.responses.forEach((res, idx) => {
        if (!res.success) {
          const errorCode = res.error?.code;
          if (
            errorCode === 'messaging/invalid-registration-token' ||
            errorCode === 'messaging/registration-token-not-registered'
          ) {
            staleTokens.push(tokens[idx]);
          }
        }
      });

      if (staleTokens.length > 0) {
        console.log(`🧹 Pruning ${staleTokens.length} stale FCM tokens...`);
        await User.updateMany(
          { 'deviceTokens.token': { $in: staleTokens } },
          { $pull: { deviceTokens: { token: { $in: staleTokens } } } }
        );
      }
    } catch (error) {
      console.error('❌ Failed to dispatch FCM multicast:', error);
    }
  }
}
