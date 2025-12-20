import {
  createTaskForCourse,
  getAllTasksForUser,
  getTaskDetailsForUser,
  markTaskAsCompleted,
} from '../services/task.service.js';

// Only for admins
export const createTask = async (req, res) => {
  try {
    const task = await createTaskForCourse({
      adminId: req.user.id,
      courseId: req.body.courseId,
      title: req.body.title,
      description: req.body.description,
      deadline: req.body.deadline,
      priority: req.body.priority,
    });

    res.status(201).json({ task });
  } catch (err) {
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
    res.json({ task });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
