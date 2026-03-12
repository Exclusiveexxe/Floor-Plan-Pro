import React from "react";
import { Link, useLocation } from "wouter";
import { useAppAuth } from "@/hooks/use-app-auth";
import { 
  LayoutDashboard, 
  Map as MapIcon, 
  Box, 
  CalendarDays, 
  Users, 
  BarChart3, 
  LogOut,
  UtensilsCrossed
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const { user, logout } = useAppAuth();
  const [location] = useLocation();

  const navItems = [
    { icon: MapIcon, label: "Floor Map", href: "/admin/map" },
    { icon: Box, label: "3D View", href: "/admin/3d" },
    { icon: CalendarDays, label: "Reservations", href: "/admin/reservations" },
    { icon: BarChart3, label: "Analytics", href: "/admin/analytics" },
    { icon: Users, label: "Staff", href: "/admin/staff" },
  ];

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-64 glass-panel border-r border-white/10 flex flex-col flex-shrink-0 z-20">
        <div className="h-20 flex items-center px-8 border-b border-white/10">
          <UtensilsCrossed className="w-8 h-8 text-primary mr-3" />
          <h1 className="text-xl font-display font-bold text-white tracking-wide">LUXE<span className="text-primary">RESTO</span></h1>
        </div>

        <div className="p-6">
          <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4">Menu</div>
          <nav className="space-y-2">
            {navItems.map((item) => {
              const isActive = location === item.href || (location === '/admin' && item.href === '/admin/map');
              return (
                <Link key={item.href} href={item.href} className={cn(
                  "flex items-center px-4 py-3 rounded-xl transition-all duration-300 font-medium",
                  isActive 
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 translate-x-1" 
                    : "text-zinc-400 hover:text-white hover:bg-white/5"
                )}>
                  <item.icon className={cn("w-5 h-5 mr-3", isActive ? "opacity-100" : "opacity-70")} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-white/10">
          <div className="flex items-center mb-6 px-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-amber-200 flex items-center justify-center text-primary-foreground font-bold shadow-lg">
              {user?.name.charAt(0) || 'A'}
            </div>
            <div className="ml-3 overflow-hidden">
              <div className="text-sm font-bold text-white truncate">{user?.name || 'Admin User'}</div>
              <div className="text-xs text-primary uppercase tracking-wider">{user?.role || 'Admin'}</div>
            </div>
          </div>
          <button 
            onClick={() => logout()}
            className="w-full flex items-center px-4 py-3 text-sm font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl transition-colors"
          >
            <LogOut className="w-5 h-5 mr-3" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Top decorative gradient */}
        <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
        
        <div className="flex-1 overflow-auto p-8 relative z-10">
          {children}
        </div>
      </main>
    </div>
  );
}
