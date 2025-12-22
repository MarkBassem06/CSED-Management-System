import prisma from '../lib/prisma.js';

export const getAllCourses = async (req, res) => {
    try {
        const { search } = req.query;
        
        const whereClause = search ? {
            OR: [
                { title: { contains: search, mode: 'insensitive' } },
                { code: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } },
                { instructor: { contains: search, mode: 'insensitive' } },
            ],
        } : {};

        const courses = await prisma.course.findMany({
            where: whereClause,
            select: {
                id: true,
                title: true,
                code: true,
                description: true,
                instructor: true,
                credits: true,
                level: true,
                createdAt: true,
            },
        });
        return res.status(200).json({ courses });
    }
    catch (err) {
        console.error('getAllCourses error', err);
        return res.status(500).json({ error: 'failed to fetch courses' });
    }
}

export const getCourseById = async (req, res) => {
    const courseId = req.params.id; // Get course ID from route parameter
    try {
        const course = await prisma.course.findUnique({
            where: { id: courseId },
            select: {
                id: true,
                title: true,
                code: true,
                description: true,
                instructor: true,
                credits: true,
                level: true,
                totalTasks: true,
                totalMaterials: true,
                semester: true,
                prerequisites: true,
                createdAt: true,
                tasks: {
                    select: {
                        id: true,
                        title: true,
                        description: true,
                        deadline: true,
                        priority: true,
                        createdAt: true,
                    },
                    orderBy: { deadline: 'asc' },
                },
                lectures: {
                    select: {
                        id: true,
                        title: true,
                        slidesUrl: true,
                        videoUrl: true,
                        week: true,
                        duration: true,
                        status: true,
                    },
                    orderBy: { week: 'asc' },
                },
                labs: {
                    select: {
                        id: true,
                        title: true,
                        labUrl: true,
                    },
                },
                sheets: {
                    select: {
                        id: true,
                        title: true,
                        sheetUrl: true,
                    },
                },
                exams: {
                    select: {
                        id: true,
                        title: true,
                        examUrl: true,
                        date: true,
                    },
                },
                references: {
                    select: {
                        id: true,
                        title: true,
                        description: true,
                        referenceurl: true,
                    },
                },
            },
        });
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }
        return res.status(200).json({ course });
    } catch (err) {
        console.error('getCourseById error', err);
        return res.status(500).json({ error: 'failed to fetch course' });
    }
}

// Get tasks for a specific course with user completion status
export const getCourseTasksForUser = async (req, res) => {
  try {
    const { id: courseId } = req.params;
    const userId = req.user.id;

    const tasks = await prisma.taskData.findMany({
      where: { courseID: courseId },
      include: {
        taskUserMaps: {
          where: { userID: userId },
          select: {
            id: true,
            isCompleted: true,
          },
        },
      },
      orderBy: { deadline: 'asc' },
    });

    // Format the response
    const formattedTasks = tasks.map(task => ({
      id: task.id,
      title: task.title,
      description: task.description,
      deadline: task.deadline,
      priority: task.priority,
      createdAt: task.createdAt,
      userTaskMapId: task.taskUserMaps[0]?.id,
      isCompleted: task.taskUserMaps[0]?.isCompleted || false,
    }));

    res.json({ tasks: formattedTasks });
  } catch (err) {
    console.error('getCourseTasksForUser error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Get all tasks for a course (Admin only)
export const getAllTasksByCourse = async (req, res) => {
  try {
    const { id: courseId } = req.params;

    const tasks = await prisma.taskData.findMany({
      where: { courseID: courseId },
      select: {
        id: true,
        title: true,
        description: true,
        deadline: true,
        priority: true,
        createdAt: true,
        _count: {
          select: {
            taskUserMaps: true,
          },
        },
      },
      orderBy: { deadline: 'asc' },
    });

    res.json({ tasks });
  } catch (err) {
    console.error('getAllTasksByCourse error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Update task (Admin only)
export const updateTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { title, description, deadline, priority } = req.body;

    // Validate admin's level matches course level
    const task = await prisma.taskData.findUnique({
      where: { id: taskId },
      include: { course: true },
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const admin = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { level: true, isAdmin: true },
    });

    if (!admin.isAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    if (admin.level !== task.course.level) {
      return res.status(403).json({ error: 'Cannot edit tasks for courses outside your level' });
    }

    // Prepare update data
    const updateData = {};
    if (title) updateData.title = title;
    if (description) updateData.description = description;
    if (priority) updateData.priority = priority.toLowerCase();
    if (deadline) {
      const deadlineDate = new Date(deadline);
      if (isNaN(deadlineDate.getTime())) {
        return res.status(400).json({ error: 'Invalid deadline format' });
      }
      updateData.deadline = deadlineDate;
    }

    const updatedTask = await prisma.taskData.update({
      where: { id: taskId },
      data: updateData,
    });

    res.json({ 
      message: 'Task updated successfully',
      task: updatedTask 
    });
  } catch (err) {
    console.error('updateTask error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Delete task (Admin only)
export const deleteTask = async (req, res) => {
  try {
    const { taskId } = req.params;

    const task = await prisma.taskData.findUnique({
      where: { id: taskId },
      include: { course: true },
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const admin = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { level: true, isAdmin: true },
    });

    if (!admin.isAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    if (admin.level !== task.course.level) {
      return res.status(403).json({ error: 'Cannot delete tasks for courses outside your level' });
    }

    // Delete all task user mappings first
    await prisma.taskUserMap.deleteMany({
      where: { taskDataID: taskId },
    });

    // Delete the task
    await prisma.taskData.delete({
      where: { id: taskId },
    });

    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    console.error('deleteTask error:', err);
    res.status(500).json({ error: err.message });
  }
};