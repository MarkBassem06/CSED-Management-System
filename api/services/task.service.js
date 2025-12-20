import prisma from '../lib/prisma.js';
import { updateUserCourseProgress, updateUserOverallProgress } from './progress.service.js';

export const createTaskForCourse = async ({
  adminId,
  courseId,
  title,
  description,
  deadline,
  priority,
}) => {
  // Validate admin
  const admin = await prisma.user.findUnique({
    where: { id: adminId },
    select: {
      isAdmin: true,
      level: true,
    },
  });

  if (!admin || !admin.isAdmin) {
    throw new Error('Unauthorized');
  }

  // Validate course belongs to admin's level
  const course = await prisma.course.findFirst({
    where: {
      id: courseId,
      level: admin.level,
    },
  });

  if (!course) {
    throw new Error('Admin cannot create tasks for this course');
  }

  // Create global task
  const task = await prisma.taskData.create({
    data: {
      title,
      description,
      deadline,
      priority,
      courseID: courseId,
    },
  });

  // Assign task to all enrolled users
  const enrollments = await prisma.userCourse.findMany({
    where: { courseId },
    select: { userId: true },
  });

  await prisma.taskUserMap.createMany({
    data: enrollments.map(e => ({
      userID: e.userId,
      taskDataID: task.id,
    })),
    skipDuplicates: true,
  });

  return task;
};


export const getAllTasksForUser = async (userId) => {
  return prisma.taskUserMap.findMany({
    where: { userID: userId },
    select: {
      id: true,
      isCompleted: true,
      taskData: {
        select: {
          title: true,
          deadline: true,
        },
      },
    },
  });
};

export const getTaskDetailsForUser = async (userId, taskUserMapId) => {
  const task = await prisma.taskUserMap.findFirst({
    where: {
      id: taskUserMapId,
      userID: userId,
    },
    select: {
      id: true,
      isCompleted: true,
      taskData: {
        select: {
          title: true,
          description: true,
          deadline: true,
          createdAt: true,
          priority: true,
          course: {
            select: {
              id: true,
              title: true,
              code: true,
              instructor: true,
              credits: true,
            },
          },
        },
      },
    },
  });

  if (!task) {
    throw new Error('Task not found');
  }

  return task;
};

export const markTaskAsCompleted = async (userId, taskUserMapId) => {
  // Ensure user owns this task
  const task = await prisma.taskUserMap.findFirst({
    where: {
      id: taskUserMapId,
      userID: userId,
    },
  });

  if (!task) {
    throw new Error('Unauthorized or task not found');
  }

  await prisma.taskUserMap.update({
    where: { id: taskUserMapId },
    data: { isCompleted: true },
  });

  await updateUserCourseProgress(userId, task.taskData.courseID);
  await updateUserOverallProgress(userId);
};