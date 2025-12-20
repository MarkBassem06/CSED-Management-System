
import express from "express"
import { enrollInCourse } from "../controllers/course.controller.js";

const router = express.Router();


router.post('/enrollCourse', enrollInCourse); // Enroll user in a course


export default router;