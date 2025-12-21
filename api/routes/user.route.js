import express from "express"
import { getUserDashboard, updateProfile } from "../controllers/user.controller.js"
import { authenticate } from "../middlewares/authenticate.js";
const router = express.Router();


router.get('/dashboard/:id',authenticate, getUserDashboard); // Get user dashboard by ID
router.put('/updateProfile/:id',authenticate, updateProfile); // Update user profile by ID

export default router;