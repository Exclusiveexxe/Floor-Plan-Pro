import React, { useState } from "react";
import { useLocation } from "wouter";
import { useAppAuth } from "@/hooks/use-app-auth";
import { UtensilsCrossed, Lock, User, ArrowLeft, UserPlus } from "lucide-react";

export function Login() {
  const { login, isLoggingIn, loginError } = useAppAuth();
  const [, setLocation] = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login({ data: { username, password } });
  };

  return (
    <div className="min-h-screen bg-background relative flex flex-col">
      {/* Top bar */}
      <div className="relative z-20 flex items-center justify-between px-4 py-3 border-b border-white/5">
        <button
          onClick={() => setLocation("/")}
          className="flex items-center gap-2 text-zinc-400 hover:text-white text-sm font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          На главную
        </button>
        <div className="flex items-center gap-2">
          <UtensilsCrossed className="w-4 h-4 text-primary" />
          <span className="font-display font-bold text-sm">LUXE<span className="text-primary">RESTO</span></span>
        </div>
        <button
          onClick={() => setLocation("/register")}
          className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-amber-300 transition-colors"
        >
          <UserPlus className="w-3.5 h-3.5" />
          Регистрация
        </button>
      </div>

      {/* Background */}
      <div
        className="absolute inset-0 z-0 opacity-40 bg-cover bg-center"
        style={{ backgroundImage: `url(${import.meta.env.BASE_URL}images/hero-bg.png)` }}
      />
      <div className="absolute inset-0 z-0 bg-gradient-to-br from-background via-background/90 to-background/50" />

      {/* Card */}
      <div className="flex-1 flex items-center justify-center p-4 relative z-10">
        <div className="glass w-full max-w-md p-8 md:p-10 rounded-[2rem] animate-in zoom-in-95 duration-700">
          <div className="text-center mb-10">
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 border border-primary/20 shadow-[0_0_30px_rgba(212,175,55,0.15)]">
              <UtensilsCrossed className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl font-display font-bold text-white tracking-tight">LUXE<span className="text-primary">RESTO</span></h1>
            <p className="text-sm text-zinc-400 mt-2 font-medium">Management Platform — Staff Login</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider ml-1">Логин</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                  placeholder="Введите логин"
                  autoComplete="username"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider ml-1">Пароль</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
              </div>
            </div>

            {loginError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-sm text-center">
                Неверный логин или пароль. Попробуйте снова.
              </div>
            )}

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full mt-4 py-3.5 rounded-xl text-sm font-bold bg-gradient-to-r from-primary to-amber-500 text-black shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50"
            >
              {isLoggingIn ? "Входим..." : "Войти"}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-white/10 text-center space-y-3">
            <div>
              <span className="text-zinc-500 text-sm">Нет аккаунта? </span>
              <button
                onClick={() => setLocation("/register")}
                className="text-primary font-semibold text-sm hover:underline"
              >
                Зарегистрироваться
              </button>
            </div>
            <button
              onClick={() => setLocation("/booking")}
              className="text-zinc-600 text-xs hover:text-zinc-400 transition-colors"
            >
              Я гость — перейти к бронированию →
            </button>
          </div>

          <div className="mt-4 text-xs text-zinc-600 text-center space-y-1">
            <p>Demo: <span className="text-zinc-500">admin / admin123</span> · <span className="text-zinc-500">staff / staff123</span></p>
          </div>
        </div>
      </div>
    </div>
  );
}
