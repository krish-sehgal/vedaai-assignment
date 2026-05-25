import Sidebar from "@/components/sidebar/Sidebar";
import Navbar from "@/components/Navbar";

export default function AssignmentsLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex h-screen bg-gray-200">
            <Sidebar />
            <div className="flex flex-col flex-1">
                <Navbar />
                <div className="overflow-y-scroll">
                    {children}
                </div>
            </div>
        </div>
    );
}