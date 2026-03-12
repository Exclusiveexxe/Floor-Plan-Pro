import React from "react";
import { Link, useLocation } from "wouter";
import { useAppAuth } from "@/hooks/use-app-auth";
import {
  Map as MapIcon, Box, CalendarDays, Users,
  BarChart3, LogOut, UtensilsCrossed, BookOpen, Globe
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AdminLayoutProps { children: React.ReactNode }

export function AdminLayout({ children }: AdminLayoutProps) {
  const { user, logout } = useAppAuth();
  const [location] = useLocation();

  const navItems = [
    { icon: MapIcon,      label: "Карта зала",       href: "/admin/map" },
    { icon: Box,          label: "3D Вид",            href: "/admin/3d" },
    { icon: CalendarDays, label: "Бронирования",      href: "/admin/reservations" },
    { icon: BarChart3,    label: "Аналитика",         href: "/admin/analytics" },
    { icon: BookOpen,     label: "Меню",              href: "/admin/menu" },
    { icon: Users,        label: "Персонал",          href: "/admin/staff" },
  ];

  const isActive = (href: string) =>
    location === href || (location === "/admin" && href === "/admin/map");

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-64 glass-panel border-r border-white/10 flex flex-col flex-shrink-0 z-20">
        <div className="h-20 flex items-center px-6 border-b border-white/10">
          <UtensilsCrossed className="w-7 h-7 text-primary mr-3" />
          <h1 className="text-xl font-display font-bold text-white tracking-wide">
            LUXE<span className="text-primary">RESTO</span>
          </h1>
        </div>

        <div className="p-5 flex-1">
          <div className="text-xs font-semibold text-zinc-600 uppercase tracking-wider mb-4 px-2">
            Управление
          </div>
          <nav className="space-y-1">
            {navItems.map(item => (
              <Link key={item.href} href={item.href} className={cn(
                "flex items-center px-4 py-2.5 rounded-xl transition-all duration-200 font-medium text-sm",
                isActive(item.href)
                  ? "bg-primary text-black shadow-lg shadow-primary/25 translate-x-0.5"
                  : "text-zinc-400 hover:text-white hover:bg-white/5"
              )}>
                <item.icon className={cn("w-4.5 h-4.5 mr-3 w-5 h-5", isActive(item.href) ? "opacity-100" : "opacity-60")} />
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 pt-4 border-t border-white/5">
            <div className="text-xs font-semibold text-zinc-600 uppercase tracking-wider mb-3 px-2">
              Публичные
            </div>
            {[
              { label: "Страница бронирования", href: "/booking" },
              { label: "Меню (публичное)",      href: "/menu" },
            ].map(link => (
              <a key={link.href} href={link.href} target="_blank" rel="noreferrer"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-zinc-500 hover:text-zinc-300 hover:bg-white/5 transition-all text-sm">
                <Globe className="w-4 h-4 opacity-60" />
                {link.label}
              </a>
            ))}
          </div>
        </div>

        <div className="p-5 border-t border-white/10">
          <div className="flex items-center mb-4 px-1">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-primary to-amber-200 flex items-center justify-center text-black font-bold text-sm shadow-lg">
              {user?.name.charAt(0) || "A"}
            </div>
            <div className="ml-3 overflow-hidden">
              <div className="text-sm font-bold text-white truncate">{user?.name || "Admin"}</div>
              <div className="text-xs text-primary uppercase tracking-wider">{user?.role || "admin"}</div>
            </div>
          </div>
          <button
            onClick={() => logout()}
            className="w-full flex items-center px-4 py-2.5 text-sm font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl transition-colors"
          >
            <LogOut className="w-4 h-4 mr-3" />
            Выйти
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
        <div className="flex-1 overflow-auto p-8 relative z-10">
          {children}
        </div>
      </main>
    </div>
  );
}
