import express from "express"
import { finishTask } from "../controllers/task.controller.js";

const router = express.Router();


router.post('/finishTask', finishTask); // Finish a task


export default router;
