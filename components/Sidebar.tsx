"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, CheckSquare, BarChart2, Image as ImageIcon, Mic } from "lucide-react";

const navItems = [
  { href: "/", label: "Dashboard", icon: Home },
  { href: "/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/insights", label: "Insights", icon: BarChart2 },
  { href: "/vision-board", label: "Vision Board", icon: ImageIcon },
  { href: "/voice-mode", label: "Voice Mode", icon: Mic },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="w-64 h-screen bg-lavender-surface border-r border-lavender-secondary flex flex-col pt-8 pb-4">
      <div className="px-6 mb-8">
        <h1 className="text-2xl font-bold text-lavender-primary flex items-center gap-2">
          <span className="text-3xl">✨</span> Clarity
        </h1>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${isActive
                  ? "bg-lavender-primary text-white"
                  : "text-lavender-text-secondary hover:bg-lavender-secondary hover:text-lavender-primary"
                }`}
            >
              <Icon size={20} />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
