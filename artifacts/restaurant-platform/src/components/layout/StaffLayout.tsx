import React from "react";
import { Link, useLocation } from "wouter";
import { useAppAuth } from "@/hooks/use-app-auth";
import { Map, Calendar, User, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

export function StaffLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAppAuth();
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="glass-panel sticky top-0 z-50 px-6 py-4 flex items-center justify-between border-b border-white/10">
        <div>
          <h1 className="font-display font-bold text-lg text-white">Staff Mode</h1>
          <p className="text-xs text-primary">{user?.name}</p>
        </div>
        <button onClick={() => logout()} className="p-2 text-zinc-400 hover:text-white rounded-full bg-white/5">
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      <main className="p-4">
        {children}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 glass border-t border-white/10 px-6 py-3 flex justify-around items-center pb-safe">
        <Link href="/staff" className={cn("flex flex-col items-center p-2 transition-colors", location === "/staff" ? "text-primary" : "text-zinc-500")}>
          <Map className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-medium">Tables</span>
        </Link>
        <Link href="/staff/reservations" className={cn("flex flex-col items-center p-2 transition-colors", location === "/staff/reservations" ? "text-primary" : "text-zinc-500")}>
          <Calendar className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-medium">Schedule</span>
        </Link>
        <div className="flex flex-col items-center p-2 text-zinc-500">
          <User className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-medium">Profile</span>
        </div>
      </nav>
    </div>
  );
}
