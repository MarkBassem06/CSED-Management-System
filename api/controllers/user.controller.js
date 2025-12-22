import prisma from '../lib/prisma.js';
import bcrypt from 'bcrypt';
import url from 'url';

export const getUserDashboard = async (req, res) => {
    const userId = req.params.id; // Get user ID from route parameter
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          username: true,
          level: true,
          email: true,
          avatar: true,
          createdAt: true,
          currentLevelName: true,
          overallProgress: true,
          completedTasksCount: true,
          streak: true,
          // lastActivityDate: true,
          userCourses: {
            select: {
              id: true,
              courseId: true,
              progress: true,
              isCompleted: true,
              course: {
                select: {
                  title: true,
                  code: true,
                }
              }
            },
          },
          MyTasks: {
            select: {
              id: true,
              isCompleted: true,
              taskData: {
                select: {
                  title: true,
                  description: true,
                  deadline: true,
                  priority: true,
                  course: {
                    select: {
                      code: true,
                    }
                  }
                }
              }
            }
          },
        },
      });

      // Check if streak should be reset (more than 24 hours since last activity)
      if (user && user.lastActivityDate) {
        const now = new Date();
        const hoursSinceLastActivity = (now - new Date(user.lastActivityDate)) / (1000 * 60 * 60);
        
        // If more than 24 hours have passed, reset streak to 0
        if (hoursSinceLastActivity > 24 && user.streak > 0) {
          await prisma.user.update({
            where: { id: userId },
            data: { streak: 0 }
          });
          user.streak = 0; // Update the returned user object
        }
      }

      return res.status(200).json({ user });
    }  catch (err) {
        console.error('getUserDashboard error', err);
        return res.status(500).json({ error: 'failed to fetch user dashboard data' });
    }
  }

export const updateProfile = async (req, res) => {
  const userId = req.params.id;
  const { username, email, avatar, password } = req.body;
  
  try {
    // Build the update data object
    const updateData = {
      username,
      email,
      avatar,
    };

    // Only hash and update password if provided
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      updateData.password = hashedPassword;
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: { 
        id: true, 
        username: true, 
        email: true, 
        avatar: true,
        level: true,
        isAdmin: true,
      }
    });
    
    return res.status(200).json({ 
      message: 'Profile updated successfully',
      user: updatedUser 
    });
  } catch (err) {
    console.error('updateProfile error', err);
    return res.status(500).json({ 
      error: 'Failed to update profile',
      message: err.message 
    });
  }
}

