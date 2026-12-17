import bcrypt from 'bcryptjs';
import { query } from '../config/db.js';
import { AppError } from '../utils/errors.js';
import { signAccessToken } from '../utils/tokens.js';
import { config } from '../config/index.js';

const PUBLIC_USER_FIELDS = 'id, name, email, created_at';

export async function registerUser({ name, email, password }) {
  const existing = await query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rows.length) {
    throw new AppError('An account with this email already exists.', 409, 'EMAIL_TAKEN');
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const { rows } = await query(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING ${PUBLIC_USER_FIELDS}`,
    [name, email, passwordHash]
  );

  const user = rows[0];
  const accessToken = signAccessToken(user);
  return { user, accessToken };
}

export async function loginUser({ email, password }) {
  const { rows } = await query(
    `SELECT id, name, email, password_hash, created_at FROM users WHERE email = $1`,
    [email]
  );
  const user = rows[0];

  // Compare against a dummy hash even when the user doesn't exist, so the
  // response time doesn't leak whether an email is registered (timing attack).
  const hashToCheck = user?.password_hash ?? '$2a$12$invalidsaltinvalidsaltinvalidsa.invalidhasheeeeeeeeeeee';
  const valid = await bcrypt.compare(password, hashToCheck);

  if (!user || !valid) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  const { password_hash, ...publicUser } = user;
  const accessToken = signAccessToken(publicUser);
  return { user: publicUser, accessToken };
}

export async function updateUserProfile(userId, { name }) {
  const { rows } = await query(
    `UPDATE users
     SET name = $1
     WHERE id = $2
     RETURNING ${PUBLIC_USER_FIELDS}`,
    [name, userId]
  );

  if (!rows[0]) {
    throw new AppError('User not found.', 404, 'USER_NOT_FOUND');
  }

  return rows[0];
}

export async function changeUserPassword(
  userId,
  { currentPassword, newPassword }
) {
  const { rows } = await query(
    'SELECT password_hash FROM users WHERE id = $1',
    [userId]
  );

  const user = rows[0];

  if (!user) {
    throw new AppError('User not found.', 404, 'USER_NOT_FOUND');
  }

  const isValid = await bcrypt.compare(
    currentPassword,
    user.password_hash
  );

  if (!isValid) {
    throw new AppError(
      'Current password is incorrect.',
      400,
      'INVALID_CURRENT_PASSWORD'
    );
  }

  const newPasswordHash = await bcrypt.hash(newPassword, 12);

  await query(
    'UPDATE users SET password_hash = $1 WHERE id = $2',
    [newPasswordHash, userId]
  );

  return { message: 'Password updated successfully.' };
}
