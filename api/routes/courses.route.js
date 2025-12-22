import express from "express"
import { 
  getAllCourses, 
  getCourseById, 
  getCourseTasksForUser,
  getAllTasksByCourse,
  updateTask,
  deleteTask 
} from "../controllers/courses.controller.js"
import { authenticate } from "../middlewares/authenticate.js"
import { requireAdmin } from "../middlewares/requireAdmin.js"

const router = express.Router();

// Public/Protected routes
router.get('/', getAllCourses);
router.get('/:id', getCourseById);
router.get('/:id/tasks', authenticate, getCourseTasksForUser);

// Admin routes
router.get('/:id/tasks/all', authenticate, requireAdmin, getAllTasksByCourse);
router.put('/tasks/:taskId', authenticate, requireAdmin, updateTask);
router.delete('/tasks/:taskId', authenticate, requireAdmin, deleteTask);

export default router;