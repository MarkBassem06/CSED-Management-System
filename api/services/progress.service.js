import prisma from '../lib/prisma.js';

export const updateUserCourseProgress = async (userId, courseId) => {
  // total tasks in course
  const totalTasks = await prisma.taskData.count({
    where: { courseID: courseId },
  });

  if (totalTasks === 0) return;

  // completed tasks by user in course
  const completedTasks = await prisma.taskUserMap.count({
    where: {
      userID: userId,
      isCompleted: true,
      taskData: {
        courseID: courseId,
      },
    },
  });

  const progress = Math.round((completedTasks / totalTasks) * 100);
  const isCompleted = progress === 100;

  await prisma.userCourse.update({
    where: {
      userId_courseId: {
        userId,
        courseId,
      },
    },
    data: {
      progress,
      isCompleted,
      completedAt: isCompleted ? new Date() : null,
    },
  });
};

export const updateUserOverallProgress = async (userId) => {
  const totalTasks = await prisma.taskUserMap.count({
    where: { userID: userId },
  });

  if (totalTasks === 0) return;

  const completedTasks = await prisma.taskUserMap.count({
    where: {
      userID: userId,
      isCompleted: true,
    },
  });

  const overallProgress = Math.round(
    (completedTasks / totalTasks) * 100
  );

  await prisma.user.update({
    where: { id: userId },
    data: { overallProgress },
  });
};
