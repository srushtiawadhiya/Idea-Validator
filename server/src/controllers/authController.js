import { config } from '../config/index.js';
import { asyncHandler } from '../utils/errors.js';
import { registerUser, loginUser , updateUserProfile , changeUserPassword } from '../services/authService.js';
import { query } from '../config/db.js';

export const register = asyncHandler(async (req, res) => {
  const { user, accessToken } = await registerUser(req.body);
  res.cookie('token', accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days to match JWT expiry
  });
  res.status(201).json({ user });
});

export const login = asyncHandler(async (req, res) => {
  const { user, accessToken } = await loginUser(req.body);
  res.cookie('token', accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days to match JWT expiry
  });
  res.json({ user });
});


export const logout = asyncHandler(async (req, res) => {
  res.clearCookie('token');
  res.status(204).end();
});

export const me = asyncHandler(async (req, res) => {
  const { rows } = await query('SELECT id, name, email, created_at FROM users WHERE id = $1', [
    req.user.id,
  ]);
  if (!rows[0]) return res.status(404).json({ error: 'NOT_FOUND', message: 'User not found.' });
  res.json({ user: rows[0] });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await updateUserProfile(req.user.id, req.body);

  res.json({
    message: 'Profile updated successfully.',
    user,
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const result = await changeUserPassword(req.user.id, req.body);

  res.json(result);
});