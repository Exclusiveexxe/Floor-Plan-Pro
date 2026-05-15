import React, { useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { UtensilsCrossed, Lock, User, Mail, Eye, EyeOff, AlertCircle } from "lucide-react";
import { getGetMeQueryKey } from "@workspace/api-client-react";

export function Register() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({ name: "", username: "", password: "", confirm: "" });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    if (!form.name.trim())     return "Введите имя";
    if (!form.username.trim()) return "Введите имя пользователя";
    if (form.password.length < 6) return "Пароль должен быть не менее 6 символов";
    if (form.password !== form.confirm) return "Пароли не совпадают";
    return "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, username: form.username, password: form.password, role: "staff" }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.message || "Ошибка регистрации"); return; }
      localStorage.setItem("auth_token", data.token);
      queryClient.setQueryData(getGetMeQueryKey(), data.user);
      setLocation(data.user.role === "staff" ? "/staff" : "/admin");
    } catch {
      setError("Ошибка сети. Попробуйте снова.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background relative flex flex-col">
      {/* Top bar */}
      <div className="relative z-20 flex items-center justify-between px-4 py-3 border-b border-white/5">
        <button onClick={() => setLocation("/")}
          className="flex items-center gap-2 text-zinc-400 hover:text-white text-sm font-medium transition-colors">
          <UtensilsCrossed className="w-4 h-4 text-primary" />
          На главную
        </button>
        <button onClick={() => setLocation("/login")}
          className="text-xs font-semibold text-zinc-500 hover:text-white transition-colors">
          Уже есть аккаунт? Войти →
        </button>
      </div>

      <div
        className="absolute inset-0 z-0 opacity-40 bg-cover bg-center"
        style={{ backgroundImage: `url(${import.meta.env.BASE_URL}images/hero-bg.png)` }}
      />
      <div className="absolute inset-0 z-0 bg-gradient-to-br from-background via-background/90 to-background/50" />

      <div className="flex-1 flex items-center justify-center p-4 relative z-10">
      <div className="glass w-full max-w-md p-8 md:p-10 rounded-[2rem]">
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-5 border border-primary/20 shadow-[0_0_30px_rgba(212,175,55,0.15)]">
            <UtensilsCrossed className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight">
            LUXE<span className="text-primary">RESTO</span>
          </h1>
          <p className="text-sm text-zinc-400 mt-1.5">Создать аккаунт</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full name */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider ml-1">Имя и фамилия</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="text" value={form.name} onChange={set("name")} required
                className="w-full bg-black/40 border border-white/10 rounded-xl pl-11 pr-4 py-3 text-white text-sm focus:outline-none focus:border-primary transition-all"
                placeholder="Иван Иванов"
              />
            </div>
          </div>

          {/* Username */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider ml-1">Имя пользователя</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="text" value={form.username} onChange={set("username")} required
                className="w-full bg-black/40 border border-white/10 rounded-xl pl-11 pr-4 py-3 text-white text-sm focus:outline-none focus:border-primary transition-all"
                placeholder="ivan_ivanov"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider ml-1">Пароль</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type={showPw ? "text" : "password"} value={form.password} onChange={set("password")} required
                className="w-full bg-black/40 border border-white/10 rounded-xl pl-11 pr-11 py-3 text-white text-sm focus:outline-none focus:border-primary transition-all"
                placeholder="Минимум 6 символов"
              />
              <button type="button" onClick={() => setShowPw(p => !p)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300">
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Confirm password */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider ml-1">Подтвердите пароль</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type={showPw ? "text" : "password"} value={form.confirm} onChange={set("confirm")} required
                className="w-full bg-black/40 border border-white/10 rounded-xl pl-11 pr-4 py-3 text-white text-sm focus:outline-none focus:border-primary transition-all"
                placeholder="Повторите пароль"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <button
            type="submit" disabled={loading}
            className="w-full mt-2 py-3.5 rounded-xl text-sm font-bold bg-gradient-to-r from-primary to-amber-500 text-black shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50"
          >
            {loading ? "Создание аккаунта..." : "Зарегистрироваться"}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-white/10 text-center">
          <span className="text-zinc-500 text-sm">Уже есть аккаунт? </span>
          <button onClick={() => setLocation("/login")} className="text-primary font-semibold text-sm hover:underline">
            Войти
          </button>
        </div>
      </div>
      </div>
    </div>
  );
}
