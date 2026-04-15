import 'dotenv/config';
import { z } from 'zod';

const Env = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(3000),

  // Auth secrets — required in production, fallback values used in dev
  ACCESS_TOKEN_SECRET: z.string().default('safara_dev_access_secret_change_in_production'),
  REFRESH_TOKEN_SECRET: z.string().default('safara_dev_refresh_secret_change_in_production'),
  JWT_SECRET: z.string().default('safara_dev_jwt_secret_change_in_production'),
  JWT_EXPIRE: z.string().default('7d'),
  ENCRYPTION_KEY: z.string().default('safara_dev_encryption_key_32chars!!'),

  // CORS
  CORS_ORIGIN: z.string().default('http://localhost:5173'),

  // File storage
  FILE_STORAGE_DIR: z.string().default('./uploads'),

  // Optional external services — omit to disable those features in dev
  FIREBASE_PROJECT_ID: z.string().optional(),
  FIREBASE_CLIENT_EMAIL: z.string().optional(),
  FIREBASE_PRIVATE_KEY: z.string().optional(),
  GOOGLE_CLIENT_ID: z.string().optional(),
  CLOUDINARY_URL: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
});

export const env = Env.parse(process.env);
