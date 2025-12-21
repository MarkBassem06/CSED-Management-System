import prisma from '../lib/prisma.js';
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
      return res.status(200).json({ user });
    }  catch (err) {
        console.error('getUserDashboard error', err);
        return res.status(500).json({ error: 'failed to fetch user dashboard data' });
    }
  }

export const updateProfile = async (req, res) => {
  const userId = req.params.id;
  const { username, email, avatar,password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { username, email, avatar, password: hashedPassword },
      select: { id, username, email, avatar }
    });
    return res.status(200).json({ updatedUser });
  }
  catch (err) {
      console.error('updateProfile error', err);
      return res.status(500).json({ error: 'failed to update profile' });
  }
}

