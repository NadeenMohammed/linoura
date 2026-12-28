import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { env } from '../_config/env.js';
import { ApiError } from '../_utils/helpers.js';

const tempDir = path.join(env.uploadDir, 'temp');
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, tempDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const id = crypto.randomBytes(8).toString('hex');
    cb(null, `${Date.now()}-${id}${ext}`);
  },
});

const imageFilter = (_req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'];
  if (allowed.includes(file.mimetype)) cb(null, true);
  else cb(new ApiError(400, 'Only JPG, PNG, WEBP, AVIF, and GIF images are allowed'));
};

const importFileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (['.csv', '.json'].includes(ext)) cb(null, true);
  else cb(new ApiError(400, 'Only CSV and JSON import files are supported'));
};

export const uploadImage = multer({
  storage,
  fileFilter: imageFilter,
  limits: { fileSize: env.maxFileSizeMb * 1024 * 1024 },
});

export const uploadImportFile = multer({
  storage,
  fileFilter: importFileFilter,
  limits: { fileSize: 25 * 1024 * 1024 },
});
