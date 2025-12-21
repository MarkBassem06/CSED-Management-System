import jwt from 'jsonwebtoken';

// Makes sure that the user trying to use the app is an authenticated user not any random user.
export const authenticate = (req, res, next) => {
  // Get token from cookie
  const token = req.cookies.token;
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    // Verify token and extract user info
    const decoded = jwt.verify(token, process.env.jwt_secret_key);
    req.user = decoded; // decoded contains { id: userId }
    next();
  } catch (err) {
    console.error('Token verification error:', err);
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};
