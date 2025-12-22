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
  // Validate required fields
  if (!title || !description || !deadline || !priority || !courseId) {
    throw new Error('Missing required fields: title, description, deadline, priority, and courseId are required');
  }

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

  // Validate and convert deadline to proper Date object
  let deadlineDate;
  if (deadline) {
    deadlineDate = new Date(deadline);
    if (isNaN(deadlineDate.getTime())) {
      throw new Error('Invalid deadline format');
    }
  } else {
    throw new Error('Deadline is required');
  }

  // Validate priority
  const validPriorities = ['low', 'medium', 'high'];
  if (!validPriorities.includes(priority.toLowerCase())) {
    throw new Error('Priority must be one of: low, medium, high');
  }

  // Create global task
  const task = await prisma.taskData.create({
    data: {
      title,
      description,
      deadline: deadlineDate,
      priority: priority.toLowerCase(),
      courseID: courseId,
    },
  });

  // Assign task to all enrolled users
  const enrollments = await prisma.userCourse.findMany({
    where: { courseId },
    select: { userId: true },
  });

  // MongoDB doesn't support skipDuplicates in createMany, so we use individual creates
  // Create task assignments for each enrolled user
  for (const enrollment of enrollments) {
    try {
      await prisma.taskUserMap.create({
        data: {
          userID: enrollment.userId,
          taskDataID: task.id,
        },
      });
    } catch (error) {
      // Skip if duplicate (already exists)
      if (error.code === 'P2002') {
        console.log(`Task already assigned to user ${enrollment.userId}`);
        continue;
      }
      throw error;
    }
  }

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

export const getAllTasksByCourse = async (courseId) => {
  return prisma.course.findMany({
    where: { courseID: courseId },
    select: {
      id: true,
      title: true,
      tasks:{
        id: true,
        title: true,
        deadline: true,
        priority: true,
      },
      labs: true,
      sheets: true,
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
  // Ensure user owns this task and get the task data with course info
  const task = await prisma.taskUserMap.findFirst({
    where: {
      id: taskUserMapId,
      userID: userId,
    },
    include: {
      taskData: {
        select: {
          courseID: true,
        },
      },
    },
  });

  if (!task) {
    throw new Error('Unauthorized or task not found');
  }

  // Update task as completed
  await prisma.taskUserMap.update({
    where: { id: taskUserMapId },
    data: { isCompleted: true },
  });

  // Update user's completed tasks count and streak
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { 
      completedTasksCount: true, 
      stackFinishedTasks: true,
      streak: true,
      lastActivityDate: true
    },
  });

  // Calculate streak
  const now = new Date();
  let newStreak = user?.streak || 0;
  const lastActivity = user?.lastActivityDate;

  if (lastActivity) {
    const hoursSinceLastActivity = (now - new Date(lastActivity)) / (1000 * 60 * 60);
    const lastActivityDateOnly = new Date(lastActivity).setHours(0, 0, 0, 0);
    const todayDateOnly = new Date(now).setHours(0, 0, 0, 0);
    
    // If more than 24 hours passed, reset streak
    if (hoursSinceLastActivity > 24) {
      newStreak = 1; // Reset to 1 for today's activity
    } 
    // If last activity was yesterday, increment streak
    else if (lastActivityDateOnly < todayDateOnly) {
      newStreak = newStreak + 1;
    }
    // If last activity was today, keep the same streak (don't increment again)
    // else: keep newStreak as is
  } else {
    // First ever task completion
    newStreak = 1;
  }

  await prisma.user.update({
    where: { id: userId },
    data: {
      completedTasksCount: (user?.completedTasksCount || 0) + 1,
      stackFinishedTasks: {
        push: taskUserMapId,
      },
      streak: newStreak,
      lastActivityDate: now,
    },
  });

  // Update progress
  await updateUserCourseProgress(userId, task.taskData.courseID);
  await updateUserOverallProgress(userId);

  return task;
};