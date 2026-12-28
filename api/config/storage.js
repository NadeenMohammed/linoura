import fs from 'fs';
import path from 'path';
import { v2 as cloudinary } from 'cloudinary';
import { env } from './env.js';

const hasCloudinaryCreds = Boolean(
  env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret
);

if (env.storageProvider === 'cloudinary' && hasCloudinaryCreds) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
  });
}

if (!fs.existsSync(env.uploadDir)) {
  fs.mkdirSync(env.uploadDir, { recursive: true });
}

export async function saveUploadedFile(file, folder = 'general') {
  if (!file) return null;

  if (env.storageProvider === 'cloudinary') {
    if (!hasCloudinaryCreds) {
      fs.unlink(file.path, () => {});
      throw new Error(
        'Cloudinary storage requires CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.'
      );
    }
    const result = await cloudinary.uploader.upload(file.path, {
      folder: `linoura/${folder}`,
      resource_type: 'auto',
    });
    fs.unlink(file.path, () => {});
    return {
      url: result.secure_url,
      provider: 'cloudinary',
      publicId: result.public_id,
    };
  }

  // Block ephemeral local disk uploads in production / Vercel
  if (env.isProduction) {
    fs.unlink(file.path, () => {});
    throw new Error(
      'Local disk uploads are disabled in production. Set STORAGE_PROVIDER=cloudinary and configure Cloudinary credentials.'
    );
  }

  // Local storage provider (development only)
  const folderPath = path.join(env.uploadDir, folder);
  if (!fs.existsSync(folderPath)) {
    fs.mkdirSync(folderPath, { recursive: true });
  }
  const destPath = path.join(folderPath, file.filename);
  if (file.path !== destPath) {
    fs.renameSync(file.path, destPath);
  }
  return {
    url: `${env.serverUrl}/uploads/${folder}/${file.filename}`,
    relativeUrl: `/uploads/${folder}/${file.filename}`,
    provider: 'local',
    filename: file.filename,
  };
}
