// server/routes/billRoutes.js
import express from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import {
  getBills,
  addBill,
  updateBill,
  deleteBill,
} from "../controllers/billController.js";

const router = express.Router();

router.get("/", authMiddleware, getBills);
router.post("/", authMiddleware, addBill);
router.put("/:id", authMiddleware, updateBill);
router.delete("/:id", authMiddleware, deleteBill);

export default router;