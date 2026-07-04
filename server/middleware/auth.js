import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const parseCookies = (cookieHeader) => {
  const cookies = {};
  if (!cookieHeader) return cookies;
  cookieHeader.split(';').forEach(cookie => {
    const parts = cookie.split('=');
    const name = parts[0].trim();
    const value = parts.slice(1).join('=').trim();
    cookies[name] = decodeURIComponent(value);
  });
  return cookies;
};

export const protect = async (req, res, next) => {
  let token;

  // 1. Extract token from HTTP-Only Cookies
  if (req.headers.cookie) {
    const cookies = parseCookies(req.headers.cookie);
    token = cookies.token;
  }

  // 2. Fallback to Authorization Header (for backwards compatibility/API testing)
  if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Access denied. Sign in required.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_stratos_token_key_12984723');
    
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) {
      return res.status(401).json({ message: 'User not found. Authorization failed.' });
    }
    next();
  } catch (error) {
    console.error(error);
    return res.status(401).json({ message: 'Session expired or invalid token. Please sign in again.' });
  }
};

export const adminOnly = (req, res, next) => {
  const systemAdminEmail = process.env.SYSTEM_ADMIN_EMAIL || 'admin@cablo.com';
  
  if (
    req.user && 
    typeof req.user.email === 'string' && 
    req.user.email.trim().toLowerCase() === systemAdminEmail.trim().toLowerCase()
  ) {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. Administrator privileges required.' });
  }
};

// Export isAdmin alias for modern semantic naming
export const isAdmin = adminOnly;
