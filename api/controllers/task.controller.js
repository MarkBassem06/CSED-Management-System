import {
  createTaskForCourse,
  getAllTasksForUser,
  getTaskDetailsForUser,
  markTaskAsCompleted,
} from '../services/task.service.js';

// Only for admins
export const createTask = async (req, res) => {
  try {
    const { courseId, title, description, deadline, priority } = req.body;

    // Validate request body
    if (!courseId || !title || !description || !deadline || !priority) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        required: ['courseId', 'title', 'description', 'deadline', 'priority'],
        received: { courseId, title, description, deadline, priority }
      });
    }

    console.log('Creating task with data:', {
      adminId: req.user?.id,
      courseId,
      title,
      description,
      deadline,
      priority,
    });

    const task = await createTaskForCourse({
      adminId: req.user.id,
      courseId,
      title,
      description,
      deadline,
      priority,
    });

    res.status(201).json({ task });
  } catch (err) {
    console.error('Create task error:', err.message);
    res.status(400).json({ error: err.message });
  }
};

// For all Users
export const getAllTasks = async (req, res) => {
  try {
    const tasks = await getAllTasksForUser(req.user.id);
    res.json({ tasks });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// For all Users
export const getTaskDetails = async (req, res) => {
  try {
    const task = await getTaskDetailsForUser(
      req.user.id,
      req.params.taskUserMapId
    );
    res.json({ task });
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
};

// For all users
export const completeTask = async (req, res) => {
  try {
    const task = await markTaskAsCompleted(
      req.user.id,
      req.params.taskUserMapId
    );
    res.json({ 
      message: 'Task completed successfully',
      task 
    });
  } catch (err) {
    console.error('Complete task error:', err.message);
    res.status(400).json({ error: err.message });
  }
};
