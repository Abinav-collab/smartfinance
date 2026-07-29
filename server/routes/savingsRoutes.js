// server/routes/savingsRoutes.js
import express from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import {
  getSavings,
  addSaving,
  updateSaving,
  deleteSaving,
} from "../controllers/savingsController.js";

const router = express.Router();

router.get("/", authMiddleware, getSavings);
router.post("/", authMiddleware, addSaving);
router.put("/:id", authMiddleware, updateSaving);
router.delete("/:id", authMiddleware, deleteSaving);

export default router;