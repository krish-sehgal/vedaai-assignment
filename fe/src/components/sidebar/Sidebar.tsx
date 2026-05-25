"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Users, FileText, Wand2, BookOpen, Settings } from "lucide-react";

const navItems = [
  { label: "Home", href: "/", icon: Home },
  { label: "My Groups", href: "/groups", icon: Users },
  { label: "Assignments", href: "/assignments", icon: FileText },
  { label: "AI Teacher's Toolkit", href: "/toolkit", icon: Wand2 },
  { label: "My Library", href: "/library", icon: BookOpen },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-74 min-h-[calc(100vh-24px)] m-3 bg-white border-r border-gray-200 rounded-2xl flex flex-col justify-between py-6 px-4">
      <div>
        <div className="flex items-center gap-2 mb-8 px-2">
          <span className="text-xl font-bold text-black">VedaAI</span>
        </div>

        <button className="w-full bg-gray-700 text-white border-4 border-orange-600 text-sm font-medium py-2 px-4 rounded-3xl mb-6 flex items-center justify-center gap-2">
          + Create Assignment
        </button>

        <nav className="flex flex-col gap-1">
          {navItems.map(({ label, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                pathname === href
                  ? "bg-gray-100 text-gray-900 font-medium"
                  : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              <Icon size={16} />
              {label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-3 px-2">
        <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-sm font-medium text-orange-600">
          D
        </div>
        <div>
          <p className="text-sm font-medium text-gray-800">Delhi Public School</p>
          <p className="text-xs text-gray-400">Bokaro Steel City</p>
        </div>
      </div>
    </aside>
  );
}