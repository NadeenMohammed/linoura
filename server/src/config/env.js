import dotenv from 'dotenv';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load root .env if present, else server/.env
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const defaultUploadDir = process.env.VERCEL
  ? path.join(os.tmpdir(), 'linoura-uploads')
  : path.resolve(__dirname, '../../', process.env.UPLOAD_DIR || './uploads');

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  serverUrl: process.env.SERVER_URL || 'http://localhost:5000',
  jwtSecret: process.env.JWT_SECRET || 'solenne-dev-jwt-secret-change-in-prod',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  adminJwtSecret: process.env.ADMIN_JWT_SECRET || 'solenne-dev-admin-secret-change-in-prod',
  adminJwtExpiresIn: process.env.ADMIN_JWT_EXPIRES_IN || '1d',
  storageProvider: (process.env.STORAGE_PROVIDER || 'local').toLowerCase(),
  uploadDir: defaultUploadDir,
  maxFileSizeMb: Number(process.env.MAX_FILE_SIZE_MB) || 8,
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
  paymentProvider: process.env.PAYMENT_PROVIDER || 'cod',
};
