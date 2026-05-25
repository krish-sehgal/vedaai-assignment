"use client";

import { useRouter } from "next/navigation";
import { Upload, Plus, Minus, X } from "lucide-react";
import { useAssignmentStore } from "@/store/assignmentStore";

const questionTypeOptions = [
    "Multiple Choice Questions",
    "Short Questions",
    "Diagram/Graph-Based Questions",
    "Numerical Problems",
    "Long Answer Questions",
];

export default function CreateAssignmentPage() {
    const router = useRouter();
    const {
        dueDate, setDueDate,
        instructions, setInstructions,
        file, setFile,
        questionTypes, setQuestionTypes,
    } = useAssignmentStore();

    const totalQuestions = questionTypes.reduce((s, q) => s + q.count, 0);
    const totalMarks = questionTypes.reduce((s, q) => s + q.count * q.marks, 0);

    const addQuestionType = () => {
        setQuestionTypes([...questionTypes, {
            id: Date.now().toString(),
            type: "Multiple Choice Questions",
            count: 1,
            marks: 1,
        }]);
    };

    const removeQuestionType = (id: string) => {
        setQuestionTypes(questionTypes.filter((q) => q.id !== id));
    };

    const updateField = (id: string, field: "type" | "count" | "marks", value: string | number) => {
        setQuestionTypes(questionTypes.map((q) => q.id === id ? { ...q, [field]: value } : q));
    };

    const handleSubmit = async () => {
        try {
            const res = await fetch("http://localhost:8000/api/assignments", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    dueDate,
                    instructions,
                    questionTypes,
                }),
            });

            const data = await res.json();
            if (data.success) {
                router.push(`/assignments/${data.assignmentId}`);
            }
        } catch (error) {
            console.error("Submit error:", error);
        }
    };

    return (
        <div className="flex-1 p-6 max-w-2xl mx-auto w-full">
            <div className="mb-6">
                <h1 className="text-xl font-semibold text-gray-900">Create Assignment</h1>
                <p className="text-sm text-gray-400">Set up a new assignment for your students</p>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6 flex flex-col gap-5">
                <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">Assignment Details</p>
                    <p className="text-xs text-gray-400 mb-3">Basic information about your assignment</p>

                    {/* File Upload */}
                    <div
                        className="border-2 border-dashed border-gray-200 rounded-xl p-6 flex flex-col items-center gap-2 cursor-pointer hover:bg-gray-50"
                        onClick={() => document.getElementById("fileInput")?.click()}
                    >
                        <Upload size={20} className="text-gray-400" />
                        <p className="text-sm text-gray-500">Choose a file or drag & drop it here</p>
                        <p className="text-xs text-gray-300">PNG, JPG, PDF up to 10MB</p>
                        <button className="text-sm border border-gray-200 px-4 py-1.5 rounded-lg text-gray-600 mt-1">
                            Browse Files
                        </button>
                        <input
                            id="fileInput"
                            type="file"
                            className="hidden"
                            accept=".png,.jpg,.jpeg,.pdf"
                            onChange={(e) => setFile(e.target.files?.[0] || null)}
                        />
                    </div>
                    {file && <p className="text-xs text-green-500 mt-1">✓ {file.name}</p>}
                </div>

                {/* Due Date */}
                <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1">Due Date</label>
                    <input
                        type="date"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none"
                    />
                </div>

                {/* Question Types */}
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <label className="text-sm font-medium text-gray-700">Question Type</label>
                        <div className="flex gap-8 text-xs text-gray-400">
                            <span>No. of Questions</span>
                            <span>Marks</span>
                        </div>
                    </div>

                    <div className="flex flex-col gap-3">
                        {questionTypes.map((q) => (
                            <div key={q.id} className="flex items-center gap-2">
                                <select
                                    value={q.type}
                                    onChange={(e) => updateField(q.id, "type", e.target.value)}
                                    className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none"
                                >
                                    {questionTypeOptions.map((opt) => (
                                        <option key={opt}>{opt}</option>
                                    ))}
                                </select>

                                {/* Count */}
                                <div className="flex items-center gap-1 border border-gray-200 rounded-lg px-2 py-1">
                                    <button onClick={() => updateField(q.id, "count", Math.max(1, q.count - 1))}>
                                        <Minus size={12} />
                                    </button>
                                    <span className="w-6 text-center text-sm">{q.count}</span>
                                    <button onClick={() => updateField(q.id, "count", q.count + 1)}>
                                        <Plus size={12} />
                                    </button>
                                </div>

                                {/* Marks */}
                                <div className="flex items-center gap-1 border border-gray-200 rounded-lg px-2 py-1">
                                    <button onClick={() => updateField(q.id, "marks", Math.max(1, q.marks - 1))}>
                                        <Minus size={12} />
                                    </button>
                                    <span className="w-6 text-center text-sm">{q.marks}</span>
                                    <button onClick={() => updateField(q.id, "marks", q.marks + 1)}>
                                        <Plus size={12} />
                                    </button>
                                </div>

                                <button onClick={() => removeQuestionType(q.id)}>
                                    <X size={14} className="text-gray-400" />
                                </button>
                            </div>
                        ))}
                    </div>

                    <button
                        onClick={addQuestionType}
                        className="flex items-center gap-1 text-sm text-gray-500 mt-3"
                    >
                        <Plus size={14} /> Add Question Type
                    </button>

                    <div className="flex gap-6 mt-3 text-xs text-gray-400">
                        <span>Total Questions : {totalQuestions}</span>
                        <span>Total Marks : {totalMarks}</span>
                    </div>
                </div>

                {/* Additional Instructions */}
                <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1">
                        Additional Information (For better output)
                    </label>
                    <textarea
                        value={instructions}
                        onChange={(e) => setInstructions(e.target.value)}
                        placeholder="eg. Generate a question paper for 3 hour exam duration..."
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none resize-none h-24"
                    />
                </div>

                {/* Buttons */}
                <div className="flex justify-between mt-2">
                    <button
                        onClick={() => router.back()}
                        className="text-sm border border-gray-200 px-5 py-2 rounded-lg text-gray-600"
                    >
                        ← Previous
                    </button>
                    <button
                        onClick={handleSubmit}
                        className="text-sm bg-gray-900 text-white px-5 py-2 rounded-lg"
                    >
                        Next →
                    </button>
                </div>
            </div>
        </div>
    );
}