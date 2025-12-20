import express from "express"
import { getAllLevels } from "../controllers/levels.controller.js"
import { getLevelById } from "../controllers/levels.controller.js"
const router = express.Router();

router.get('/levels', getAllLevels);
router.get('/levels/:id', getLevelById);

export default router;