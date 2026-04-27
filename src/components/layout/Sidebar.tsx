"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  FileSpreadsheet, 
  LogOut,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  BarChart2
} from "lucide-react";
import { UserButton } from "@clerk/nextjs";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
  { icon: Users, label: "Students", href: "/dashboard/students" },
  { icon: BookOpen, label: "Subjects", href: "/dashboard/subjects" },
  { icon: FileSpreadsheet, label: "Results", href: "/dashboard/results" },
  { icon: BarChart2, label: "Reports", href: "/dashboard/reports" },
];

export function Sidebar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <motion.aside 
      initial={false}
      animate={{ width: isCollapsed ? 100 : 288 }}
      className="bg-slate-900 text-white flex flex-col h-screen sticky top-0 shrink-0 transition-all duration-300 relative z-[100]"
    >
      <div className="p-8 flex items-center gap-3 overflow-hidden">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shrink-0">
          <GraduationCap className="w-6 h-6 text-white" />
        </div>
        <AnimatePresence>
          {!isCollapsed && (
            <motion.span 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="text-xl font-extrabold tracking-tight whitespace-nowrap"
            >
              Result MS
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <nav className="flex-1 px-4">
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all font-medium text-slate-400 hover:text-white hover:bg-slate-800",
                    isActive && "bg-indigo-600 text-white shadow-lg shadow-indigo-900/50 hover:bg-indigo-600",
                    isCollapsed && "justify-center px-0"
                  )}
                  title={isCollapsed ? item.label : ""}
                >
                  <item.icon className="w-5 h-5 shrink-0" />
                  {!isCollapsed && (
                    <motion.span
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="whitespace-nowrap"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <button 
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-4 top-10 w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-lg hover:bg-indigo-700 transition-colors z-50"
      >
        {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>

      <div className="p-4 mt-auto border-t border-slate-800 overflow-hidden">
        <div className={cn("flex items-center gap-3 px-4 py-4", isCollapsed && "justify-center px-0")}>
          <UserButton />
          {!isCollapsed && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex flex-col whitespace-nowrap"
            >
              <span className="text-sm font-semibold text-white">Administrator</span>
              <span className="text-xs text-slate-500">School Panel</span>
            </motion.div>
          )}
        </div>
      </div>
    </motion.aside>
  );
}
