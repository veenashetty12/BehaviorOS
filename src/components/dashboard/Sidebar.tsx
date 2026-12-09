"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useClerk, useUser } from "@clerk/nextjs";
import { motion } from "framer-motion";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { useAPI } from "@/lib/use-api";
import { PRO_BILLING_ENABLED } from "@/lib/plan";

const navItems = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: (active: boolean) => (
      <svg className={`w-4 h-4 ${active ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400 dark:text-white/40"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={active ? 2 : 1.6}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
  },
  {
    href: "/habits",
    label: "Habits",
    icon: (active: boolean) => (
      <svg className={`w-4 h-4 ${active ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400 dark:text-white/40"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={active ? 2 : 1.6}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    badge: true,
  },
  {
    href: "/goals",
    label: "Goals",
    icon: (active: boolean) => (
      <svg className={`w-4 h-4 ${active ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400 dark:text-white/40"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={active ? 2 : 1.6}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  },
  {
    href: "/analytics",
    label: "Analytics",
    icon: (active: boolean) => (
      <svg className={`w-4 h-4 ${active ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400 dark:text-white/40"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={active ? 2 : 1.6}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
  {
    href: "/reports",
    label: "AI Reports",
    icon: (active: boolean) => (
      <svg className={`w-4 h-4 ${active ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400 dark:text-white/40"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={active ? 2 : 1.6}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
    ),
  },
  {
    href: "/settings",
    label: "Settings",
    icon: (active: boolean) => (
      <svg className={`w-4 h-4 ${active ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400 dark:text-white/40"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={active ? 2 : 1.6}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
];

interface SidebarProps {
  userName: string;
  userPlan?: string;
}

export default function Sidebar({ userName, userPlan }: SidebarProps) {
  const pathname = usePathname();
  const { signOut } = useClerk();
  const { user } = useUser();
  const { data: settings } = useAPI<{ plan: string }>(PRO_BILLING_ENABLED ? "/api/settings" : null);

  const currentPlan = (userPlan || settings?.plan || "free").toLowerCase();
  const isPro = currentPlan === "pro";

  const displayName = user?.firstName || user?.fullName || userName || "User";
  const displayInitial = (user?.firstName || user?.fullName || userName || "U").charAt(0).toUpperCase();

  return (
    <aside className="hidden lg:flex fixed left-0 top-0 h-full w-[240px] flex-col border-r border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0d0f1a] z-40 transition-colors duration-200">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-slate-100 dark:border-white/[0.08]">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="relative">
            <div className="absolute inset-0 rounded-xl bg-indigo-500/30 blur-md scale-125 group-hover:bg-indigo-400/40 transition-all duration-300" />
            <div className="relative w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center font-black text-xs shadow-lg shadow-indigo-600/30 text-white">
              B
            </div>
          </div>
          <div>
            <span className="font-bold text-sm tracking-tight text-slate-900 dark:text-white">
              Behavior<span className="bg-gradient-to-r from-indigo-500 to-violet-500 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">OS</span>
            </span>
            <div className="text-[10px] text-slate-400 dark:text-[#94a3b8] -mt-0.5 font-medium">Behavior Intelligence</div>
          </div>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileHover={{ x: 2 }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 relative group ${
                  active
                    ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-white"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-[#94a3b8] dark:hover:text-white dark:hover:bg-white/[0.05]"
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-indigo-600 dark:bg-indigo-400 rounded-full"
                  />
                )}
                {item.icon(active)}
                <span>{item.label}</span>
                {item.badge && (
                  <span className="ml-auto text-[10px] bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/20 rounded-full px-1.5 py-0.5 font-semibold">
                    Today
                  </span>
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* User + signout */}
      <div className="px-3 py-4 border-t border-slate-100 dark:border-white/[0.08]">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#121422] border border-slate-100 dark:border-white/[0.06]">
          {user?.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.imageUrl}
              alt={displayName}
              className="w-7 h-7 rounded-full object-cover flex-shrink-0"
            />
          ) : (
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-xs font-bold text-white flex-shrink-0 shadow-sm">
              {displayInitial}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-slate-800 dark:text-white/80 truncate">{displayName}</p>
            {!PRO_BILLING_ENABLED ? (
              <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold flex items-center gap-1">
                <span>Beta Access</span>
                <span>✨</span>
              </span>
            ) : isPro ? (
              <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold flex items-center gap-1">
                <span>Pro plan</span>
                <span>⭐</span>
              </span>
            ) : (
              <span className="text-[10px] text-slate-400 dark:text-white/30 font-medium">Free plan</span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <ThemeToggle className="p-1.5" />
            <button
              onClick={() => signOut({ redirectUrl: "/" })}
              className="text-slate-400 hover:text-slate-700 hover:bg-slate-200/50 dark:text-white/30 dark:hover:text-white/70 transition-colors p-1.5 rounded-lg dark:hover:bg-white/[0.04]"
              title="Sign out"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
