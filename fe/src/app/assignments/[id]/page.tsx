"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter, useParams } from "next/navigation";

type Question = {
    question: string;
    difficulty: "Easy" | "Moderate" | "Hard";
    marks: number;
};

type Section = {
    title: string;
    instruction: string;
    questions: Question[];
};

type Paper = {
    school: string;
    subject: string;
    className: string;
    time: string;
    maxMarks: number;
    sections: Section[];
};

type AssignmentStatus = "pending" | "processing" | "done" | "failed";

const difficultyColor: Record<string, string> = {
    Easy: "bg-green-100 text-green-600",
    Moderate: "bg-yellow-100 text-yellow-600",
    Hard: "bg-red-100 text-red-600",
};

export default function OutputPage() {
    const router = useRouter();
    const params = useParams();
    const assignmentId = params.id as string;

    const [paper, setPaper] = useState<Paper | null>(null);
    const [status, setStatus] = useState<AssignmentStatus>("pending");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const wsRef = useRef<WebSocket | null>(null);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // Track which assignmentId we've already started fetching for.
    // This prevents React Strict Mode's double-invoke from resetting loading
    // state back to true after the paper has already loaded.
    const fetchingForIdRef = useRef<string | null>(null);

    const clearPolling = () => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
        if (wsRef.current) {
            wsRef.current.close();
            wsRef.current = null;
        }
    };

    useEffect(() => {
        if (!assignmentId) return;
        let cancelled = false;

        const startLivePolling = () => {
            const ws = new WebSocket(`ws://localhost:8000?assignmentId=${assignmentId}`);
            wsRef.current = ws;

            ws.onmessage = (event) => {
                if (cancelled) return;
                try {
                    const data = JSON.parse(event.data);
                    if (data.status === "done" && data.paper) {
                        setPaper(data.paper);
                        setStatus("done");
                        clearPolling();
                    } else if (data.status === "failed") {
                        setError("Paper generation failed. Please try again.");
                        setStatus("failed");
                        clearPolling();
                    }
                } catch (_) { }
            };

            intervalRef.current = setInterval(async () => {
                if (cancelled) return;
                try {
                    const res = await fetch(`http://localhost:8000/api/assignments/${assignmentId}`);
                    const data = await res.json();
                    const a = data.assignment;
                    if (a?.status === "done" && a.generatedPaper) {
                        setPaper(a.generatedPaper as Paper);
                        setStatus("done");
                        clearPolling();
                    } else if (a?.status === "failed") {
                        setError("Paper generation failed. Please try again.");
                        setStatus("failed");
                        clearPolling();
                    }
                } catch (_) { }
            }, 3000);
        };

        const init = async () => {
            // KEY FIX: Only reset to loading state if this is a fresh navigation
            // to a new assignment. If fetchingForIdRef already matches, this is
            // React Strict Mode's second invocation — skip the loading reset so
            // we don't flash the spinner after the paper is already showing.
            if (fetchingForIdRef.current !== assignmentId) {
                fetchingForIdRef.current = assignmentId;
                setPaper(null);
                setStatus("pending");
                setError(null);
                setLoading(true);
            }

            try {
                const res = await fetch(`http://localhost:8000/api/assignments/${assignmentId}`);
                const data = await res.json();

                if (!data.success || !data.assignment) {
                    if (!cancelled) setError("Assignment not found.");
                    return;
                }

                const a = data.assignment;
                if (cancelled) return;

                setStatus(a.status);

                if (a.status === "done" && a.generatedPaper) {
                    setPaper(a.generatedPaper as Paper);
                    setStatus("done");
                    setLoading(false);
                    console.log('1');
                } else if (a.status === "failed") {
                    setError("Paper generation failed. Please try again.");
                    setStatus("failed");
                    setLoading(false);
                    console.log('2');
                } else {
                    setLoading(false);
                    startLivePolling();
                    console.log('3');
                }
            } catch (e) {
                if (!cancelled) setError("Failed to load assignment.");
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        init();

        return () => {
            cancelled = true;
            clearPolling();
        };
    }, [assignmentId]);

    if (loading) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center gap-3">
                <div className="w-8 h-8 border-4 border-orange-400 border-t-transparent rounded-full animate-spin" />
                <p className="text-sm text-gray-500">Loading assignment...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center gap-3">
                <p className="text-gray-400 text-sm">{error}</p>
                <button
                    onClick={() => router.push("/assignments")}
                    className="text-sm bg-gray-900 text-white px-4 py-2 rounded-lg"
                >
                    Back to Assignments
                </button>
            </div>
        );
    }

    if (status === "pending" || status === "processing") {
        return (
            <div className="flex-1 flex flex-col items-center justify-center gap-3">
                <div className="w-8 h-8 border-4 border-orange-400 border-t-transparent rounded-full animate-spin" />
                <p className="text-sm text-gray-500">Generating your question paper...</p>
                <p className="text-xs text-gray-400">This may take a moment</p>
            </div>
        );
    }

    if (!paper) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center gap-3">
                <p className="text-gray-400 text-sm">No paper generated yet.</p>
                <button
                    onClick={() => router.push("/assignments/create")}
                    className="text-sm bg-gray-900 text-white px-4 py-2 rounded-lg"
                >
                    Create Assignment
                </button>
            </div>
        );
    }

    return (
        <div className="flex-1 p-6 max-w-3xl mx-auto w-full">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-xl font-semibold text-gray-900">Assignment Output</h1>
                    <p className="text-sm text-gray-400">Generated question paper</p>
                </div>
                <button className="text-sm bg-gray-900 text-white px-4 py-2 rounded-lg">
                    Download as PDF
                </button>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-8" id="paper-content">
                <div className="text-center mb-6 border-b border-gray-200 pb-4">
                    <h2 className="text-lg font-bold text-gray-900">{paper.school}</h2>
                    <p className="text-sm text-gray-600">Subject: {paper.subject}</p>
                    <p className="text-sm text-gray-600">Class: {paper.className}</p>
                    <div className="flex justify-between mt-2 text-xs text-gray-500">
                        <span>Time Allowed: {paper.time}</span>
                        <span>Maximum Marks: {paper.maxMarks}</span>
                    </div>
                </div>

                <div className="flex gap-6 mb-6 text-sm">
                    <div className="flex-1">Name: <span className="border-b border-gray-400 inline-block w-40 ml-1" /></div>
                    <div className="flex-1">Roll No: <span className="border-b border-gray-400 inline-block w-32 ml-1" /></div>
                    <div className="flex-1">Section: <span className="border-b border-gray-400 inline-block w-24 ml-1" /></div>
                </div>

                {/* Null-safe map in case Groq returned a malformed paper */}
                {(paper.sections ?? []).map((section, si) => (
                    <div key={si} className="mb-6">
                        <h3 className="text-sm font-bold text-gray-800 mb-1">{section.title}</h3>
                        <p className="text-xs text-gray-400 italic mb-3">{section.instruction}</p>
                        <div className="flex flex-col gap-3">
                            {(section.questions ?? []).map((q, qi) => (
                                <div key={qi} className="flex justify-between items-start gap-4">
                                    <p className="text-sm text-gray-700 flex-1">{qi + 1}. {q.question}</p>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${difficultyColor[q.difficulty] ?? "bg-gray-100 text-gray-600"}`}>
                                            {q.difficulty}
                                        </span>
                                        <span className="text-xs text-gray-400">{q.marks}M</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex justify-end gap-3 mt-4">
                <button
                    onClick={() => router.push("/assignments/create")}
                    className="text-sm border border-gray-200 px-4 py-2 rounded-lg text-gray-600"
                >
                    ↺ Regenerate
                </button>
            </div>
        </div>
    );
}