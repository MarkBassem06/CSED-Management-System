import {
  createTaskForCourse,
  getAllTasksForUser,
  getTaskDetailsForUser,
  markTaskAsCompleted,
  // --- Import the new service functions ---
  getAllTasksByCourse, 
  updateTaskDetails    
} from '../services/task.service.js';

// ==========================================
// ADMIN CONTROLLERS
// ==========================================

// 1. Create a new Task
export const createTask = async (req, res) => {
  try {
    const { courseId, title, description, deadline, priority } = req.body;

    if (!courseId || !title || !description || !deadline || !priority) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        required: ['courseId', 'title', 'description', 'deadline', 'priority']
      });
    }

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

// 2. NEW: Get all tasks for a specific course (For Admin Modal)
export const getCourseTasks = async (req, res) => {
  try {
    const { courseId } = req.params;
    
    // Call the service function we fixed in the previous step
    const tasks = await getAllTasksByCourse(courseId);
    
    res.json({ tasks });
  } catch (err) {
    console.error('Get course tasks error:', err.message);
    res.status(500).json({ error: 'Failed to fetch course tasks' });
  }
};

// 3. NEW: Edit a Task (For Admin Edit Button)
export const editTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { title, description, deadline, priority } = req.body;

    // Filter updates (only update fields that are sent)
    const updateData = {};
    if (title) updateData.title = title;
    if (description) updateData.description = description;
    if (priority) updateData.priority = priority;
    if (deadline) updateData.deadline = new Date(deadline); // Ensure valid Date

    const task = await updateTaskDetails(taskId, updateData);

    res.json({ message: "Task updated successfully", task });
  } catch (err) {
    console.error('Edit task error:', err.message);
    res.status(500).json({ error: 'Failed to update task' });
  }
};

// ==========================================
// USER (STUDENT) CONTROLLERS
// ==========================================

export const getAllTasks = async (req, res) => {
  try {
    const tasks = await getAllTasksForUser(req.user.id);
    res.json({ tasks });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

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