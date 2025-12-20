import express from "express"
import { getAllCourses } from "../controllers/courses.controller.js"
import { getCourseById } from "../controllers/courses.controller.js"
const router = express.Router();

router.get('/courses', getAllCourses);
router.get('/courses/:id', getCourseById);

export default router;