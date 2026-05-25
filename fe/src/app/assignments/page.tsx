"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Funnel, MoreVertical, Plus } from "lucide-react";

export default function AssignmentsPage() {
    const router = useRouter();
    const [assignments, setAssignments] = useState<Array<{ id: string; title: string; assignedOn: string; due: string; }>>([]);
    const [loading, setLoading] = useState(true);
    const [openMenu, setOpenMenu] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const menuRef = useRef<HTMLDivElement | null>(null);

    const formatDate = (dateStr?: string) => {
        if (!dateStr) return "-";
        try {
            return new Date(dateStr).toLocaleDateString("en-US", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
            });
        } catch (e) {
            return "-";
        }
    };

    useEffect(() => {
        const fetchAssignments = async () => {
            try {
                const res = await fetch("http://localhost:8000/api/assignments");
                const data = await res.json();
                if (data.success) {
                    const mapped = data.assignments.map((a: any) => ({
                        id: a._id,
                        title: a.title || "Untitled Assignment",
                        assignedOn: formatDate(a.createdAt),
                        due: formatDate(a.dueDate),
                    }));
                    setAssignments(mapped);
                }
            } catch (error) {
                console.error("Failed to fetch assignments:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchAssignments();
    }, []);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setOpenMenu(null);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        try {
            const res = await fetch(`http://localhost:8000/api/assignments/${id}`, {
                method: "DELETE",
            });
            const data = await res.json();
            if (data.success) {
                setAssignments((prev) => prev.filter((a) => a.id !== id));
            }
        } catch (error) {
            console.error("Failed to delete assignment:", error);
        }
        setOpenMenu(null);
    };

    const filteredAssignments = assignments.filter((a) =>
        a.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (loading) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 py-20">
                <div className="w-8 h-8 border-4 border-orange-400 border-t-transparent rounded-full animate-spin" />
                <p className="text-sm text-gray-500">Loading assignments...</p>
            </div>
        );
    }

    if (assignments.length === 0) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center gap-4">
                <img className="w-75 h-75" src="empty.png" alt="empty graphic" />
                <h2 className="text-lg font-bold text-gray-800">No assignments yet</h2>
                <p className="text-sm text-gray-400 text-center max-w-xs">
                    Create your first assignment to start collecting and grading student submissions. You can set up rubrics, define marking criteria, and let AI assist with grading.
                </p>
                <button
                    onClick={() => router.push("/assignments/create")}
                    className="bg-gray-900 text-white text-sm px-4 py-2 rounded-3xl flex items-center gap-0.5"
                >
                    <Plus />
                    <p>Create Your First Assignment</p>
                </button>
            </div>
        )
    }

    return (
        <div className="flex-1 p-6">
            <div className="mb-6">
                <h1 className="text-xl font-semibold text-gray-900">Assignments</h1>
                <p className="text-sm text-gray-400">Manage and create assignments for your classes.</p>
            </div>

            <div className="flex items-center justify-between mb-4 p-4 rounded-3xl bg-white">
                <button className="text-sm px-3 py-1.5 text-gray-500 flex items-center gap-1">
                    <Funnel size={18} />
                    <p>Filter by</p>
                </button>
                <input
                    type="text"
                    placeholder="Search Assignment"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="text-sm border border-gray-200 px-4 py-2 rounded-3xl w-56 outline-none focus:border-gray-400"
                />
            </div>

            {filteredAssignments.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                    <p className="text-sm">No assignments matching "{searchQuery}"</p>
                </div>
            ) : (
                <div className="grid grid-cols-2 gap-4" ref={menuRef}>
                    {filteredAssignments.map((a) => (
                        <div
                            key={a.id}
                            onClick={() => router.push(`/assignments/${a.id}`)}
                            className="bg-white h-40 border border-gray-200 rounded-xl p-4 relative flex flex-col justify-between hover:border-gray-300 transition-all cursor-pointer"
                        >
                            <div className="flex justify-between items-start">
                                <h3 className="text-xl font-bold text-gray-800 line-clamp-1">{a.title}</h3>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setOpenMenu(openMenu === a.id ? null : a.id);
                                    }}
                                    className="p-1 hover:bg-gray-100 rounded-full text-gray-400"
                                >
                                    <MoreVertical size={16} />
                                </button>
                            </div>
                            {openMenu === a.id && (
                                <div className="absolute right-8 top-14 bg-white border border-gray-200 rounded-xl shadow-xl z-10 text-sm p-1.5 w-36">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            router.push(`/assignments/${a.id}`);
                                        }}
                                        className="block px-4 py-1.5 rounded-lg hover:bg-gray-100 w-full text-left text-gray-700 cursor-pointer"
                                    >
                                        View Assignment
                                    </button>
                                    <button
                                        onClick={(e) => handleDelete(a.id, e)}
                                        className="block px-4 py-1.5 rounded-lg hover:bg-gray-100 w-full text-left text-red-500 cursor-pointer font-medium"
                                    >
                                        Delete
                                    </button>
                                </div>
                            )}
                            <div className="flex items-center justify-between">
                                <p className="text-xs text-gray-400"><span className="font-bold text-black">Assigned on</span> : {a.assignedOn}</p>
                                <p className="text-xs text-gray-400"><span className="font-bold text-black">Due</span> : {a.due}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            <div className="relative bottom-0 w-full h-18.25 flex justify-center items-center bg-linear-to-b from-50% from-transparent to-gray-500 backdrop-blur">
                <button
                    onClick={() => router.push("/assignments/create")}
                    className="bg-gray-800 text-white px-5 py-2 rounded-3xl hover:bg-gray-900 transition-colors">
                    Create Assignment
                </button>
            </div>
        </div>
    );
}