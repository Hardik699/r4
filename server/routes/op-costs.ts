import { RequestHandler } from "express";
import { getDB } from "../db";
import { ObjectId } from "mongodb";

export const handleGetOpCosts: RequestHandler = async (req, res) => {
  try {
    const db = getDB();
    if (!db) {
      return res.status(500).json({ success: false, message: "Database not connected" });
    }

    const opCosts = await db
      .collection("op_costs")
      .find({})
      .sort({ year: -1, month: -1 })
      .toArray();

    res.json({
      success: true,
      data: opCosts,
    });
  } catch (error) {
    console.error("Error fetching OP costs:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const handleCreateOpCost: RequestHandler = async (req, res) => {
  try {
    const db = getDB();
    if (!db) {
      return res.status(500).json({ success: false, message: "Database not connected" });
    }

    const { month, year, costs, production } = req.body;

    if (!month || !year || !costs || !production) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    // Calculate auto OP cost per Kg
    const totalCost = Object.values(costs).reduce((sum: number, val: any) => sum + (Number(val) || 0), 0);
    const totalKgs = (Number(production.mithaiProduction) || 0) + (Number(production.namkeenProduction) || 0);
    const autoOpCostPerKg = totalKgs > 0 ? totalCost / totalKgs : 0;

    const opCostData = {
      month,
      year,
      costs,
      production,
      autoOpCostPerKg,
      manualOpCostPerKg: null,
      useManualOpCost: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("op_costs").insertOne(opCostData);

    res.json({
      success: true,
      message: "OP Cost created successfully",
      data: { ...opCostData, _id: result.insertedId },
    });
  } catch (error) {
    console.error("Error creating OP cost:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const handleUpdateOpCost: RequestHandler = async (req, res) => {
  try {
    const db = getDB();
    if (!db) {
      return res.status(500).json({ success: false, message: "Database not connected" });
    }

    const { id } = req.params;
    const { month, year, costs, production } = req.body;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid ID" });
    }

    // Calculate auto OP cost per Kg
    const totalCost = Object.values(costs).reduce((sum: number, val: any) => sum + (Number(val) || 0), 0);
    const totalKgs = (Number(production.mithaiProduction) || 0) + (Number(production.namkeenProduction) || 0);
    const autoOpCostPerKg = totalKgs > 0 ? totalCost / totalKgs : 0;

    const updateData = {
      month,
      year,
      costs,
      production,
      autoOpCostPerKg,
      updatedAt: new Date(),
    };

    const result = await db
      .collection("op_costs")
      .findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: updateData },
        { returnDocument: "after" }
      );

    if (!result.value) {
      return res.status(404).json({ success: false, message: "OP Cost not found" });
    }

    res.json({
      success: true,
      message: "OP Cost updated successfully",
      data: result.value,
    });
  } catch (error) {
    console.error("Error updating OP cost:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const handleDeleteOpCost: RequestHandler = async (req, res) => {
  try {
    const db = getDB();
    if (!db) {
      return res.status(500).json({ success: false, message: "Database not connected" });
    }

    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid ID" });
    }

    const result = await db.collection("op_costs").deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ success: false, message: "OP Cost not found" });
    }

    res.json({
      success: true,
      message: "OP Cost deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting OP cost:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const handleBulkUpdateOpCosts: RequestHandler = async (req, res) => {
  try {
    const db = getDB();
    if (!db) {
      return res.status(500).json({ success: false, message: "Database not connected" });
    }

    const { updates } = req.body;

    if (!Array.isArray(updates)) {
      return res.status(400).json({ success: false, message: "Invalid updates format" });
    }

    const bulkOps = updates.map(update => ({
      updateOne: {
        filter: { _id: new ObjectId(update.id) },
        update: {
          $set: {
            manualOpCostPerKg: update.manualOpCostPerKg,
            useManualOpCost: update.useManualOpCost,
            updatedAt: new Date(),
          }
        }
      }
    }));

    const result = await db.collection("op_costs").bulkWrite(bulkOps);

    res.json({
      success: true,
      message: "OP Costs updated successfully",
      data: {
        modifiedCount: result.modifiedCount,
      },
    });
  } catch (error) {
    console.error("Error bulk updating OP costs:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
