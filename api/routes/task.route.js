import express from 'express';
import { authenticate } from '../middlewares/authenticate.js';
import { requireAdmin } from '../middlewares/requireAdmin.js';

import { 
  createTask, 
  getAllTasks, 
  getTaskDetails, 
  completeTask,
  // --- Import the new controllers ---
  getCourseTasks,
  editTask
} from '../controllers/task.controller.js';

const router = express.Router();

// ==========================================
// ADMIN ROUTES
// ==========================================

// Create a new task
router.post('/admin/tasks', authenticate, requireAdmin, createTask);

// NEW: Get all tasks for a specific course (For the Admin "See Tasks" modal)
router.get('/course/:courseId', authenticate, requireAdmin, getCourseTasks);

// NEW: Edit a specific task (For the Admin "Edit" button)
router.put('/:taskId', authenticate, requireAdmin, editTask);


// ==========================================
// USER ROUTES (Students)
// ==========================================

// Get all assigned tasks for the logged-in user
router.get('/', authenticate, getAllTasks);

// Get details of a specific task assignment
router.get('/:taskUserMapId', authenticate, getTaskDetails);

// Mark a task as complete
router.patch('/:taskUserMapId/complete', authenticate, completeTask);

export default router;