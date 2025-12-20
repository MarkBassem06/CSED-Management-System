import express from 'express';
import { authenticate } from '../middlewares/authenticate.js';
import { requireAdmin } from '../middlewares/requireAdmin.js';

import { createTask, getAllTasks, getTaskDetails, completeTask } from '../controllers/task.controller.js';

const router = express.Router();

// Router For admins
router.post('/admin/tasks', authenticate, requireAdmin, createTask);

// Router for users
router.get('/tasks', authenticate, getAllTasks);
router.get('/tasks/:taskUserMapId', authenticate, getTaskDetails);
router.patch('/tasks/:taskUserMapId/complete', authenticate, completeTask);

export default router;
