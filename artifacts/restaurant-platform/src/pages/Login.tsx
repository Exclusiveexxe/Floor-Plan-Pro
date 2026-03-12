import React, { useState } from "react";
import { useAppAuth } from "@/hooks/use-app-auth";
import { UtensilsCrossed, Lock, User } from "lucide-react";

export function Login() {
  const { login, isLoggingIn, loginError } = useAppAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login({ data: { username, password } });
  };

  return (
    <div className="min-h-screen bg-background relative flex items-center justify-center p-4">
      {/* Cinematic Background */}
      <div 
        className="absolute inset-0 z-0 opacity-40 bg-cover bg-center"
        style={{ backgroundImage: `url(${import.meta.env.BASE_URL}images/hero-bg.png)` }}
      />
      <div className="absolute inset-0 z-0 bg-gradient-to-br from-background via-background/90 to-background/50" />

      <div className="glass w-full max-w-md p-8 md:p-10 rounded-[2rem] z-10 relative animate-in zoom-in-95 duration-700">
        <div className="text-center mb-10">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 border border-primary/20 shadow-[0_0_30px_rgba(212,175,55,0.15)]">
            <UtensilsCrossed className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight">LUXE<span className="text-primary">RESTO</span></h1>
          <p className="text-sm text-zinc-400 mt-2 font-medium">Management Platform</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider ml-1">Username</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
              <input 
                type="text" 
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                placeholder="Enter username"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider ml-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
              <input 
                type="password" 
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          {loginError && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-sm text-center">
              Invalid credentials. Please try again.
            </div>
          )}

          <button 
            type="submit" 
            disabled={isLoggingIn}
            className="w-full mt-4 py-3.5 rounded-xl text-sm font-bold bg-gradient-to-r from-primary to-amber-500 text-black shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50"
          >
            {isLoggingIn ? "Authenticating..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-white/10 text-center">
          <span className="text-zinc-500 text-sm">Нет аккаунта? </span>
          <a href="/register" className="text-primary font-semibold text-sm hover:underline">
            Зарегистрироваться
          </a>
        </div>

        <div className="mt-4 text-xs text-zinc-600 text-center space-y-1">
          <p>Demo: <span className="text-zinc-500">admin / admin123</span> · <span className="text-zinc-500">staff / staff123</span></p>
        </div>
      </div>
    </div>
  );
}
