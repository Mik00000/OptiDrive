import jwt from 'jsonwebtoken';

const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  // A default here would be public in the repository and let anyone forge a session.
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is required');
  }
  return secret;
};

// Read at import time so a misconfigured server fails on startup, not on the first login.
const JWT_SECRET = getJwtSecret();

export const generateToken = (userId: string, workspaceId: string) => {
  return jwt.sign({ userId, workspaceId }, JWT_SECRET, { expiresIn: '14d' });
};

export const verifyToken = (token: string) => {
  return jwt.verify(token, JWT_SECRET) as { userId: string; workspaceId: string };
};
