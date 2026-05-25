import mongoose from "mongoose";

const questionTypeSchema = new mongoose.Schema({
    type: String,
    count: Number,
    marks: Number,
});

const assignmentSchema = new mongoose.Schema({
    title: { type: String, default: "Untitled Assignment" },
    dueDate: { type: Date },
    instructions: { type: String },
    questionTypes: [questionTypeSchema],
    status: { type: String, enum: ["pending", "processing", "done", "failed"], default: "pending" },
    generatedPaper: { type: Object, default: null },
    createdAt: { type: Date, default: Date.now },
});

export const Assignment = mongoose.model("Assignment", assignmentSchema);