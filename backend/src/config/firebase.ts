import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';
import { env } from './env';

let messagingInstance: admin.messaging.Messaging | null = null;

const initializeFirebase = () => {
  try {
    let serviceAccount: any = null;

    // 1. Try loading from raw JSON environment variable (ideal for Render/Cloud)
    if (env.FIREBASE_SERVICE_ACCOUNT_JSON) {
      try {
        serviceAccount = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON);
      } catch (jsonErr) {
        // Check if it's base64 encoded
        const decoded = Buffer.from(env.FIREBASE_SERVICE_ACCOUNT_JSON, 'base64').toString('utf8');
        serviceAccount = JSON.parse(decoded);
      }
    } else {
      // 2. Try loading from service account file
      const serviceAccountPath = path.resolve(process.cwd(), env.FIREBASE_SERVICE_ACCOUNT_PATH);
      if (fs.existsSync(serviceAccountPath)) {
        serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
      }
    }

    if (serviceAccount) {
      if (!admin.apps.length) {
        admin.initializeApp({
          credential: admin.credential.cert(serviceAccount),
        });
      }
      messagingInstance = admin.messaging();
      console.log('✅ Firebase Admin SDK initialized successfully');
    } else {
      console.warn(
        '⚠️ Firebase service account not found.\n' +
          '   Push notifications will run in Mock/Dev mode (logged to console).\n' +
          '   On Render, set the FIREBASE_SERVICE_ACCOUNT_JSON environment variable.'
      );
    }
  } catch (error) {
    console.warn('⚠️ Failed to initialize Firebase Admin SDK:', error);
  }
};

initializeFirebase();

export const getMessaging = (): admin.messaging.Messaging | null => messagingInstance;
