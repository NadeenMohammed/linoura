import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { prisma } from '../_config/prisma.js';
import { ApiError, asyncHandler } from '../_utils/helpers.js';
import { signAdminToken, signUserToken } from '../_middleware/auth.js';

export const register = asyncHandler(async (req, res) => {
  const { email, password, firstName, lastName, phone, company } = req.body;
  if (!email || !password || !firstName || !lastName) {
    throw new ApiError(400, 'Email, password, first name, and last name are required');
  }
  if (String(password).length < 6) {
    throw new ApiError(400, 'Password must be at least 6 characters');
  }

  const normalizedEmail = String(email).toLowerCase().trim();
  const exists = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (exists) throw new ApiError(409, 'An account with this email already exists');

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      email: normalizedEmail,
      passwordHash,
      role: 'CUSTOMER',
      customer: {
        create: {
          firstName: String(firstName).trim(),
          lastName: String(lastName).trim(),
          phone: phone ? String(phone).trim() : null,
          company: company ? String(company).trim() : null,
        },
      },
    },
    include: { customer: true },
  });

  const token = signUserToken(user);
  res.status(201).json({
    success: true,
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      customer: user.customer,
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError(400, 'Email and password are required');

  const user = await prisma.user.findUnique({
    where: { email: String(email).toLowerCase().trim() },
    include: { customer: true },
  });
  if (!user || !user.isActive) throw new ApiError(401, 'Invalid email or password');

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new ApiError(401, 'Invalid email or password');

  const token = signUserToken(user);
  res.json({
    success: true,
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      customer: user.customer,
    },
  });
});

export const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError(400, 'Email and password are required');

  const user = await prisma.user.findUnique({
    where: { email: String(email).toLowerCase().trim() },
    include: { admin: true },
  });
  if (!user || !user.isActive || !['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
    throw new ApiError(401, 'Invalid administrator credentials');
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new ApiError(401, 'Invalid administrator credentials');

  const token = signAdminToken(user);
  res.json({
    success: true,
    token,
    admin: {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.admin?.name || 'Administrator',
      title: user.admin?.title || 'Store Administrator',
    },
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) throw new ApiError(400, 'Email address is required');

  const user = await prisma.user.findUnique({
    where: { email: String(email).toLowerCase().trim() },
  });

  if (user) {
    const resetToken = crypto.randomBytes(24).toString('hex');
    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken,
        resetExpiry: new Date(Date.now() + 60 * 60 * 1000),
      },
    });
  }

  // Generic success response to prevent account enumeration
  res.json({
    success: true,
    message: 'If an account exists for that email, password reset instructions have been prepared.',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: {
      id: req.user.id,
      email: req.user.email,
      role: req.user.role,
      customer: req.user.customer,
    },
  });
});
