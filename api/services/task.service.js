import prisma from '../lib/prisma.js';
import { updateUserCourseProgress, updateUserOverallProgress } from './progress.service.js';

// --- 1. CREATE TASK ---
export const createTaskForCourse = async ({
  adminId,
  courseId,
  title,
  description,
  deadline,
  priority,
}) => {
  if (!title || !description || !deadline || !priority || !courseId) {
    throw new Error('Missing required fields');
  }

  // Validate admin
  const admin = await prisma.user.findUnique({
    where: { id: adminId },
    select: { isAdmin: true, level: true },
  });

  if (!admin || !admin.isAdmin) throw new Error('Unauthorized');

  // Validate course belongs to admin's level
  const course = await prisma.course.findFirst({
    where: { id: courseId, level: admin.level },
  });

  if (!course) throw new Error('Admin cannot create tasks for this course');

  // Create global task
  const task = await prisma.taskData.create({
    data: {
      title,
      description,
      deadline: new Date(deadline),
      priority: priority.toLowerCase(),
      courseID: courseId,
    },
  });

  // Assign to all enrolled users
  const enrollments = await prisma.userCourse.findMany({
    where: { courseId },
    select: { userId: true },
  });

  // Create mappings
  for (const enrollment of enrollments) {
    try {
      await prisma.taskUserMap.create({
        data: { userID: enrollment.userId, taskDataID: task.id },
      });
    } catch (error) {
      if (error.code !== 'P2002') throw error; // Ignore duplicates
    }
  }

  return task;
};

// --- 2. GET ALL TASKS FOR A SPECIFIC COURSE (ADMIN VIEW) ---
export const getAllTasksByCourse = async (courseId) => {
  // FIX: Query TaskData directly, not the Course model
  return await prisma.taskData.findMany({
    where: { courseID: courseId },
    orderBy: { deadline: 'asc' }, // Sort by deadline usually makes sense
    select: {
      id: true,
      title: true,
      description: true,
      deadline: true,
      priority: true,
      createdAt: true,
    }
  });
};

// --- 3. UPDATE TASK (FOR EDIT BUTTON) ---
export const updateTaskDetails = async (taskId, updateData) => {
  return await prisma.taskData.update({
    where: { id: taskId },
    data: updateData,
  });
};

// --- 4. GET ALL TASKS FOR A USER (STUDENT VIEW) ---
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
          priority: true,
          course: { select: { code: true } }
        },
      },
    },
  });
};

// --- 5. GET DETAILS ---
export const getTaskDetailsForUser = async (userId, taskUserMapId) => {
  const task = await prisma.taskUserMap.findFirst({
    where: { id: taskUserMapId, userID: userId },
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
            select: { title: true, code: true, instructor: true, credits: true },
          },
        },
      },
    },
  });

  if (!task) throw new Error('Task not found');
  return task;
};

// --- 6. COMPLETE TASK ---
export const markTaskAsCompleted = async (userId, taskUserMapId) => {
  const task = await prisma.taskUserMap.findFirst({
    where: { id: taskUserMapId, userID: userId },
    include: { taskData: { select: { courseID: true } } },
  });

  if (!task) throw new Error('Task not found');

  await prisma.taskUserMap.update({
    where: { id: taskUserMapId },
    data: { isCompleted: true },
  });

  // Streak Logic
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { completedTasksCount: true, streak: true, lastActivityDate: true },
  });

  const now = new Date();
  let newStreak = user?.streak || 0;
  
  if (user?.lastActivityDate) {
    const lastDate = new Date(user.lastActivityDate);
    const isSameDay = lastDate.toDateString() === now.toDateString();
    const isYesterday = new Date(now.setDate(now.getDate() - 1)).toDateString() === lastDate.toDateString();

    if (isYesterday) newStreak += 1;
    else if (!isSameDay) newStreak = 1; // Reset if gap > 1 day
  } else {
    newStreak = 1;
  }

  await prisma.user.update({
    where: { id: userId },
    data: {
      completedTasksCount: (user?.completedTasksCount || 0) + 1,
      streak: newStreak,
      lastActivityDate: new Date(), // Reset time to now
    },
  });

  await updateUserCourseProgress(userId, task.taskData.courseID);
  await updateUserOverallProgress(userId);

  return task;
};