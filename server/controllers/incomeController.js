// server/controllers/incomeController.js
import Income from "../models/Income.js";

export const getIncome = async (req, res) => {
  try {
    const income = await Income.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(income);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const addIncome = async (req, res) => {
  try {
    const income = await Income.create({
      ...req.body,
      userId: req.user.id,
    });
    res.status(201).json(income);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateIncome = async (req, res) => {
  try {
    const income = await Income.findById(req.params.id);
    if (!income) return res.status(404).json({ message: "Income not found" });
    if (income.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    const updated = await Income.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteIncome = async (req, res) => {
  try {
    const income = await Income.findById(req.params.id);
    if (!income) return res.status(404).json({ message: "Income not found" });
    if (income.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    await income.deleteOne();
    res.json({ message: "Income deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};