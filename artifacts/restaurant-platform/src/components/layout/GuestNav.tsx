import React, { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { UtensilsCrossed, Menu, X, CalendarDays, BookOpen, Phone, LogIn, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";

interface GuestNavProps {
  activeTab?: "menu" | "booking" | "lookup" | null;
  onTabChange?: (tab: "menu" | "booking" | "lookup") => void;
}

export function GuestNav({ activeTab, onTabChange }: GuestNavProps) {
  const [, setLocation] = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const nav = [
    { label: "Меню",           icon: BookOpen,     tab: "menu"    as const, href: "/menu" },
    { label: "Бронирование",   icon: CalendarDays, tab: "booking" as const, href: "/booking" },
    { label: "Моя бронь",      icon: Phone,        tab: "lookup"  as const, href: "/booking" },
  ];

  const handleNav = (href: string, tab: "menu" | "booking" | "lookup") => {
    setMobileOpen(false);
    if (onTabChange) {
      onTabChange(tab);
    } else {
      setLocation(href);
    }
  };

  return (
    <header className={cn(
      "sticky top-0 z-50 transition-all duration-300",
      scrolled
        ? "bg-black/80 backdrop-blur-xl border-b border-white/10 shadow-2xl"
        : "bg-black/50 backdrop-blur-sm border-b border-white/5"
    )}>
      <div className="max-w-6xl mx-auto px-4 flex items-center gap-4 h-14">

        {/* Logo */}
        <button
          onClick={() => setLocation("/")}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity shrink-0"
        >
          <div className="w-8 h-8 bg-primary/15 border border-primary/30 rounded-lg flex items-center justify-center">
            <UtensilsCrossed className="w-4 h-4 text-primary" />
          </div>
          <span className="font-display font-bold text-base tracking-tight">
            LUXE<span className="text-primary">RESTO</span>
          </span>
        </button>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1 flex-1 ml-2">
          {nav.map(({ label, icon: Icon, tab, href }) => (
            <button
              key={tab}
              onClick={() => handleNav(href, tab)}
              className={cn(
                "flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium transition-all",
                activeTab === tab
                  ? "bg-primary text-black font-semibold"
                  : "text-zinc-400 hover:text-white hover:bg-white/8"
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </nav>

        {/* Auth buttons */}
        <div className="hidden md:flex items-center gap-2 ml-auto">
          <button
            onClick={() => setLocation("/login")}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/8 transition-all"
          >
            <LogIn className="w-3.5 h-3.5" />
            Войти
          </button>
          <button
            onClick={() => setLocation("/register")}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold bg-primary/15 border border-primary/30 text-primary hover:bg-primary/25 transition-all"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Регистрация
          </button>
        </div>

        {/* Mobile burger */}
        <button
          className="ml-auto md:hidden p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/8 transition-all"
          onClick={() => setMobileOpen(o => !o)}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/8 bg-black/90 backdrop-blur-xl px-4 py-3 space-y-1">
          {nav.map(({ label, icon: Icon, tab, href }) => (
            <button
              key={tab}
              onClick={() => handleNav(href, tab)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-left",
                activeTab === tab
                  ? "bg-primary text-black font-semibold"
                  : "text-zinc-300 hover:text-white hover:bg-white/8"
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
          <div className="pt-2 border-t border-white/8 flex gap-2">
            <button
              onClick={() => { setMobileOpen(false); setLocation("/login"); }}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium text-zinc-400 border border-white/10 hover:text-white hover:bg-white/5 transition-all"
            >
              <LogIn className="w-4 h-4" />Войти
            </button>
            <button
              onClick={() => { setMobileOpen(false); setLocation("/register"); }}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold bg-primary/15 border border-primary/30 text-primary hover:bg-primary/25 transition-all"
            >
              <UserPlus className="w-4 h-4" />Регистрация
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
