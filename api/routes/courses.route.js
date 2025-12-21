import express from "express"
import { getAllCourses } from "../controllers/courses.controller.js"
import { getCourseById } from "../controllers/courses.controller.js"
const router = express.Router();

router.get('/', getAllCourses);
router.get('/:id', getCourseById);

export default router;