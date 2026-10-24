import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { z } from 'zod';

// Automatically locate .env file from current working directory or relative to project root
const envPaths = [
  path.resolve(process.cwd(), '.env'),
  path.resolve(__dirname, '../../.env'),
  path.resolve(__dirname, '../.env'),
];

for (const p of envPaths) {
  if (fs.existsSync(p)) {
    dotenv.config({ path: p });
    break;
  }
}

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('5001'),
  MONGO_URI: z.string().default('mongodb://127.0.0.1:27017/freesplit'),
  JWT_ACCESS_SECRET: z
    .string()
    .min(16)
    .default('freesplit_dev_jwt_access_secret_key_minimum_32_chars!'),
  JWT_REFRESH_SECRET: z
    .string()
    .min(16)
    .default('freesplit_dev_jwt_refresh_secret_key_minimum_32_chars!'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('30d'),
  GOOGLE_CLIENT_ID: z.string().default(''),
  FIREBASE_SERVICE_ACCOUNT_PATH: z.string().default('./firebase-service-account.json'),
  FIREBASE_SERVICE_ACCOUNT_JSON: z.string().optional(),
});

export const env = envSchema.parse(process.env);
