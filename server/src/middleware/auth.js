import { verifyAccessToken } from '../utils/tokens.js';
import { AppError } from '../utils/errors.js';

function extractToken(req) {
  let token = req.cookies?.token;
  if (!token) {
    const header = req.headers.authorization || '';
    const [scheme, headerToken] = header.split(' ');
    if (scheme === 'Bearer' && headerToken) {
      token = headerToken;
    }
  }
  return token;
}

/** Requires a valid access token from cookie or Bearer header. Attaches req.user = { id, email, name }. */
export function requireAuth(req, res, next) {
  const token = extractToken(req);

  if (!token) {
    return next(new AppError('Authentication required.', 401, 'NO_TOKEN'));
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = { id: payload.sub, email: payload.email, name: payload.name };
    next();
  } catch (err) {
    const code = err.name === 'TokenExpiredError' ? 'TOKEN_EXPIRED' : 'INVALID_TOKEN';
    next(new AppError('Session expired or invalid. Please refresh.', 401, code));
  }
}

/** Optional auth — attaches req.user if a valid token is present (cookie or header), but never blocks.
 *  Used on the public share-link route so we can still 200 for logged-out visitors. */
export function optionalAuth(req, res, next) {
  const token = extractToken(req);
  
  if (token) {
    try {
      const payload = verifyAccessToken(token);
      req.user = { id: payload.sub, email: payload.email, name: payload.name };
    } catch {
      // ignore — treated as logged out
    }
  }
  next();
}
