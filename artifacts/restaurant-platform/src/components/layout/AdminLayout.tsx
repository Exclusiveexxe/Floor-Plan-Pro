import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAppAuth } from "@/hooks/use-app-auth";
import {
  Map as MapIcon, Box, CalendarDays, Users, BarChart3, LogOut,
  UtensilsCrossed, BookOpen, Globe, Menu, X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { icon: MapIcon,      label: "Карта зала",   href: "/admin/map" },
  { icon: Box,          label: "3D Вид",        href: "/admin/3d" },
  { icon: CalendarDays, label: "Бронирования",  href: "/admin/reservations" },
  { icon: BarChart3,    label: "Аналитика",     href: "/admin/analytics" },
  { icon: BookOpen,     label: "Меню",          href: "/admin/menu" },
  { icon: Users,        label: "Персонал",      href: "/admin/staff" },
];

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAppAuth();
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive = (href: string) =>
    location === href || (location === "/admin" && href === "/admin/map");

  const NavContent = () => (
    <>
      <div className="h-[68px] flex items-center px-6 border-b border-white/10 shrink-0">
        <UtensilsCrossed className="w-6 h-6 text-primary mr-2.5" />
        <h1 className="text-lg font-display font-bold text-white tracking-wide">
          LUXE<span className="text-primary">RESTO</span>
        </h1>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <p className="text-[10px] font-semibold text-zinc-600 uppercase tracking-widest mb-3 px-1">Управление</p>
        <nav className="space-y-0.5">
          {NAV.map(item => (
            <Link key={item.href} href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center px-3 py-2.5 rounded-xl transition-all duration-150 font-medium text-sm",
                isActive(item.href)
                  ? "bg-primary text-black shadow-lg shadow-primary/20"
                  : "text-zinc-400 hover:text-white hover:bg-white/5"
              )}>
              <item.icon className={cn("w-4 h-4 mr-3 shrink-0", isActive(item.href) ? "opacity-100" : "opacity-60")} />
              {item.label}
            </Link>
          ))}
        </nav>

        <p className="text-[10px] font-semibold text-zinc-600 uppercase tracking-widest mb-3 px-1 mt-5">Публичные</p>
        {[{label:"Бронирование",href:"/booking"},{label:"Меню гостей",href:"/menu"}].map(l=>(
          <a key={l.href} href={l.href} target="_blank" rel="noreferrer"
            className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-zinc-500 hover:text-zinc-300 hover:bg-white/5 rounded-xl transition-all">
            <Globe className="w-4 h-4 opacity-50" />{l.label}
          </a>
        ))}
      </div>

      <div className="p-4 border-t border-white/10 shrink-0">
        <div className="flex items-center gap-3 mb-3 px-1">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-amber-200 flex items-center justify-center text-black font-bold text-sm shadow">
            {user?.name?.charAt(0) ?? "A"}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-semibold text-white truncate leading-tight">{user?.name ?? "Admin"}</p>
            <p className="text-[11px] text-primary uppercase tracking-wide leading-tight">{user?.role}</p>
          </div>
        </div>
        <button onClick={() => logout()}
          className="w-full flex items-center px-3 py-2.5 text-sm font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl transition-colors">
          <LogOut className="w-4 h-4 mr-3" />Выйти
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-56 glass-panel border-r border-white/10 flex-col shrink-0 z-20">
        <NavContent />
      </aside>

      {/* Mobile overlay sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-50 w-64 h-full glass-panel border-r border-white/10 flex flex-col">
            <NavContent />
          </aside>
        </div>
      )}

      {/* Main content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative min-w-0">
        <div className="absolute top-0 left-0 right-0 h-48 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none z-0" />

        {/* Mobile top bar */}
        <div className="md:hidden flex items-center gap-3 px-4 py-3 border-b border-white/10 glass-panel z-10">
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-xl bg-white/5 text-zinc-400">
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <UtensilsCrossed className="w-5 h-5 text-primary" />
            <span className="font-display font-bold text-white">LUXE<span className="text-primary">RESTO</span></span>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-4 md:p-8 relative z-10">
          {children}
        </div>
      </main>
    </div>
  );
}
