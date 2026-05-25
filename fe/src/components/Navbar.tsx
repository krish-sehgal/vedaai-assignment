import { ArrowLeft, Bell, ChevronDown, LayoutGrid } from "lucide-react";

export default function Navbar() {
    return (
        <div className="flex items-center justify-between px-6 py-3 m-3 rounded-2xl bg-gray-50 border-b border-gray-200">
            <div className="flex gap-2.5">
                <div className="bg-white p-2 rounded-full">
                    <ArrowLeft />
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-400">
                    <LayoutGrid />
                    <span>Assignment</span>
                </div>
            </div>
            <div className="flex items-center gap-3">
                <button className="relative bg-gray-100 p-1.5 rounded-full">
                    <Bell size={18} className="text-gray-500" />
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
                </button>
                <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg shadow">
                    <div className="w-7 h-7 rounded-full bg-orange-100 flex items-center justify-center text-xs font-medium text-orange-600">
                        J
                    </div>
                    <span className="text-sm text-gray-700 font-semibold">John Doe</span>
                    <ChevronDown />
                </div>
            </div>
        </div>
    );
}