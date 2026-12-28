import dotenv from 'dotenv';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load root .env in local development
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const isVercel = Boolean(process.env.VERCEL);
const isProduction = nodeEnv === 'production' || isVercel;

function requireProdEnv(name, devFallback) {
  const value = process.env[name];
  if (value && value.trim()) return value.trim();
  if (isProduction) {
    throw new Error(`Missing required production environment variable: ${name}`);
  }
  return devFallback;
}

const defaultUploadDir = isVercel
  ? path.join(os.tmpdir(), 'linoura-uploads')
  : path.resolve(__dirname, '../../', process.env.UPLOAD_DIR || './uploads');

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  isVercel,
  isProduction,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  serverUrl: process.env.SERVER_URL || 'http://localhost:5000',
  jwtSecret: requireProdEnv('JWT_SECRET', 'linoura-local-dev-jwt-secret'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  adminJwtSecret: requireProdEnv('ADMIN_JWT_SECRET', 'linoura-local-dev-admin-secret'),
  adminJwtExpiresIn: process.env.ADMIN_JWT_EXPIRES_IN || '1d',
  storageProvider: (process.env.STORAGE_PROVIDER || (isProduction ? 'cloudinary' : 'local')).toLowerCase(),
  uploadDir: defaultUploadDir,
  maxFileSizeMb: Number(process.env.MAX_FILE_SIZE_MB) || 8,
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
  paymentProvider: process.env.PAYMENT_PROVIDER || 'cod',
};
