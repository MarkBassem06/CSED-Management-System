import express from "express"
import { getUserDashboard, updateProfile } from "../controllers/user.controller.js"
const router = express.Router();


router.get('/dashboard/:id', getUserDashboard); // Get user dashboard by ID
router.put('/updateProfile/:id', updateProfile); // Update user profile by ID

export default router;