// server/controllers/savingsController.js
import Savings from "../models/Savings.js";

export const getSavings = async (req, res) => {
  try {
    const savings = await Savings.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(savings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const addSaving = async (req, res) => {
  try {
    const saving = await Savings.create({
      ...req.body,
      userId: req.user.id,
    });
    res.status(201).json(saving);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateSaving = async (req, res) => {
  try {
    const saving = await Savings.findById(req.params.id);
    if (!saving) return res.status(404).json({ message: "Saving not found" });
    if (saving.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    const updated = await Savings.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteSaving = async (req, res) => {
  try {
    const saving = await Savings.findById(req.params.id);
    if (!saving) return res.status(404).json({ message: "Saving not found" });
    if (saving.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    await saving.deleteOne();
    res.json({ message: "Saving deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};