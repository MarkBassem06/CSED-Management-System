import prisma from '../lib/prisma.js';

export const requireAdmin = async (req, res, next) => {
  try {
    // req.user.id is set by authenticate middleware
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { isAdmin: true }
    });

    if (!user || !user.isAdmin) {
      return res.status(403).json({ error: 'Admins only' });
    }
    
    next();
  } catch (err) {
    console.error('requireAdmin error:', err);
    return res.status(500).json({ error: 'Failed to verify admin status' });
  }
};