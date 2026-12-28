import jwt from 'jsonwebtoken';
import { env } from '../_config/env.js';
import { prisma } from '../_config/prisma.js';
import { ApiError } from '../_utils/helpers.js';

export function signUserToken(user) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

export function signAdminToken(user) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role, isAdmin: true }, env.adminJwtSecret, {
    expiresIn: env.adminJwtExpiresIn,
  });
}

export async function requireAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) throw new ApiError(401, 'Authentication required');

    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      include: { customer: true, admin: true },
    });
    if (!user || !user.isActive) throw new ApiError(401, 'Account unavailable');
    req.user = user;
    next();
  } catch (err) {
    next(err instanceof ApiError ? err : new ApiError(401, 'Invalid or expired token'));
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (token) {
      const decoded = jwt.verify(token, env.jwtSecret);
      const user = await prisma.user.findUnique({
        where: { id: decoded.id },
        include: { customer: true },
      });
      if (user && user.isActive) req.user = user;
    }
  } catch {
    // Ignore invalid optional token
  }
  next();
}

export async function requireAdmin(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) throw new ApiError(401, 'Admin authentication required');

    let decoded;
    try {
      decoded = jwt.verify(token, env.adminJwtSecret);
    } catch {
      throw new ApiError(401, 'Invalid or expired admin token');
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      include: { admin: true },
    });
    if (!user || !user.isActive || !['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
      throw new ApiError(403, 'Admin privileges required');
    }
    req.adminUser = user;
    next();
  } catch (err) {
    next(err);
  }
}
