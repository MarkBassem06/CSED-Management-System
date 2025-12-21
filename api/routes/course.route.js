
import express from "express"
import { enrollInCourse } from "../controllers/course.controller.js";
import { authenticate } from "../middlewares/authenticate.js";

const router = express.Router();


router.post('/enrollCourse', authenticate ,enrollInCourse); // Enroll user in a course


export default router;