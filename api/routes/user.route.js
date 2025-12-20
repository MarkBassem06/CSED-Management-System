import express from "express"
import { getUserDashboard } from "../controllers/user.controller.js"
const router = express.Router();


router.get('/dashboard/:id', getUserDashboard); // Get user dashboard by ID


export default router;