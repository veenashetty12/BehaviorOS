"use client";

import { useState } from "react";
import Sidebar from "./Sidebar";
import MobileBottomNav from "./MobileBottomNav";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { useUser } from "@clerk/nextjs";

interface AppLayoutProps {
  children: React.ReactNode;
  userName: string;
  userPlan?: string;
}

export default function AppLayout({ children, userName, userPlan }: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useUser();
  const displayName = user?.firstName || user?.fullName || userName || "User";
  const displayInitial = (user?.firstName || user?.fullName || userName || "U").charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#090a12] text-slate-900 dark:text-[#f8fafc] flex transition-colors duration-200">
      {/* Desktop Sidebar */}
      <Sidebar userName={displayName} userPlan={userPlan} />

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen lg:ml-[240px]">
        {/* Mobile top bar */}
        <div className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-white/[0.08] bg-white/90 dark:bg-[#0d0f1a]/95 backdrop-blur-xl sticky top-0 z-20">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-400 to-violet-600 flex items-center justify-center font-black text-xs shadow-lg shadow-indigo-600/30">
              B
            </div>
            <span className="font-semibold text-sm">
              Behavior<span className="text-indigo-400">OS</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle className="p-1.5" />
            {user?.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.imageUrl} alt={displayName} className="w-8 h-8 rounded-full object-cover" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-xs font-bold text-white shadow-sm">
                {displayInitial}
              </div>
            )}
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1 p-4 sm:p-6 pb-24 lg:pb-6 max-w-5xl w-full mx-auto">
          {children}
        </main>

        {/* Mobile bottom nav */}
        <MobileBottomNav />
      </div>
    </div>
  );
}
