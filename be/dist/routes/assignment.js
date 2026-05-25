import { Router } from "express";
import { Assignment } from "../models/Assignment.js";
import { assignmentQueue } from "../lib/queue.js";
const router = Router();
// Create Assignment & add to queue
router.post("/", async (req, res) => {
    try {
        const { dueDate, instructions, questionTypes } = req.body;
        const assignment = await Assignment.create({
            dueDate,
            instructions,
            questionTypes,
        });
        await assignmentQueue.add("generate", {
            assignmentId: assignment._id.toString(),
            instructions,
            questionTypes,
        }, {
            attempts: 1, // Don't retry — failure is handled explicitly in the worker
        });
        console.log('assignment created');
        res.status(201).json({ success: true, assignmentId: assignment._id });
    }
    catch (error) {
        res.status(500).json({ success: false, error });
    }
});
// Get All Assignments
router.get("/", async (req, res) => {
    try {
        const assignments = await Assignment.find().sort({ createdAt: -1 });
        res.json({ success: true, assignments });
    }
    catch (error) {
        res.status(500).json({ success: false, error });
    }
});
// Get Assignment by ID
router.get("/:id", async (req, res) => {
    try {
        const assignment = await Assignment.findById(req.params.id);
        if (!assignment)
            return res.status(404).json({ success: false, message: "Not found" });
        res.json({ success: true, assignment });
    }
    catch (error) {
        res.status(500).json({ success: false, error });
    }
});
// Delete Assignment
router.delete("/:id", async (req, res) => {
    try {
        const assignment = await Assignment.findByIdAndDelete(req.params.id);
        if (!assignment)
            return res.status(404).json({ success: false, message: "Not found" });
        res.json({ success: true, message: "Deleted successfully" });
    }
    catch (error) {
        res.status(500).json({ success: false, error });
    }
});
export default router;
