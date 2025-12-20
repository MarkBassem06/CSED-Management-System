// Makes sure that the user trying to use the app is an authenticated user not any random user.
export const authenticate = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthenticated' });
  }
  next();
};
