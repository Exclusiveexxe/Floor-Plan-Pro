import React, { useState } from "react";
import {
  UtensilsCrossed, Monitor, Database, Zap, Users, BarChart3, MapPin,
  Code2, Globe, Github, ExternalLink, ChevronRight, Star, Shield,
  Smartphone, CalendarDays, BookOpen, Layers, Check, ArrowUpRight
} from "lucide-react";

const LIVE_URL = "/";

const techStack = [
  { cat: "Frontend", items: ["React 18", "TypeScript", "Vite", "Tailwind CSS", "Radix UI", "Three.js", "React Query"] },
  { cat: "Backend", items: ["Node.js", "Express 5", "TypeScript", "WebSockets (ws)", "OpenAPI 3.1"] },
  { cat: "Database", items: ["PostgreSQL", "Drizzle ORM", "Drizzle Kit", "Zod Validation"] },
  { cat: "Tooling", items: ["pnpm Workspaces", "Orval Codegen", "esbuild", "tsx"] },
];

const features = [
  { icon: MapPin, title: "Интерактивная карта зала", desc: "2D drag-and-drop редактор с реальным временем статусов столиков. Цвет-кодирование: свободен / занят / бронь / уборка." },
  { icon: Layers, title: "3D-визуализация", desc: "Three.js рендеринг зала ресторана с камерой, освещением и кликабельными столиками." },
  { icon: CalendarDays, title: "Онлайн-бронирование", desc: "Гостевая форма брони с выбором столика, времени, подтверждением и поиском по телефону." },
  { icon: BookOpen, title: "Цифровое меню", desc: "Категории, поиск, фотографии, аллергены, вес, метки «хит» для гостей без авторизации." },
  { icon: BarChart3, title: "Аналитика", desc: "Пиковые часы, популярные столики, загруженность зала, экспорт CSV/JSON." },
  { icon: Zap, title: "WebSocket Real-time", desc: "Мгновенное обновление статусов между вкладками — без перезагрузки страницы." },
  { icon: Users, title: "Роли и доступ", desc: "Admin / Manager / Staff — каждая роль видит только свой интерфейс." },
  { icon: Shield, title: "Безопасность", desc: "Parameterized queries (Drizzle ORM), JWT-like токены, валидация Zod на каждом эндпоинте." },
];

const screens = [
  { label: "Лендинг (гость)", color: "from-amber-500/20 to-yellow-600/10", icon: Globe, desc: "Parallax-герой с фото ресторана, навигация для гостей" },
  { label: "Карта столиков", color: "from-blue-500/20 to-indigo-600/10", icon: MapPin, desc: "Интерактивная 2D-схема с цветами статусов" },
  { label: "3D-вид зала", color: "from-purple-500/20 to-violet-600/10", icon: Layers, desc: "Three.js изометрический вид с кликом по столику" },
  { label: "Меню для гостей", color: "from-emerald-500/20 to-green-600/10", icon: BookOpen, desc: "Категории, поиск, фото блюд, цены" },
  { label: "Бронирование", color: "from-rose-500/20 to-red-600/10", icon: CalendarDays, desc: "Выбор столика → модалка → подтверждение" },
  { label: "Аналитика", color: "from-orange-500/20 to-amber-600/10", icon: BarChart3, desc: "Пиковые часы, топ столики, воронка броней" },
];

export function Portfolio() {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <div className="min-h-screen bg-[#080808] text-white font-sans antialiased overflow-x-hidden">

      {/* ── HERO ──────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-6 py-24 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(212,175,55,0.12),transparent)]" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.015%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')]" />

        <div className="relative z-10 text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-400 text-xs font-semibold tracking-widest uppercase mb-8">
            <Star className="w-3 h-3 fill-amber-400" />
            UI/UX · Full-stack · SaaS
          </div>

          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-14 h-14 bg-amber-500/15 border border-amber-500/30 rounded-2xl flex items-center justify-center">
              <UtensilsCrossed className="w-7 h-7 text-amber-400" />
            </div>
          </div>

          <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-none mb-4">
            LUXE<span className="text-amber-400">RESTO</span>
          </h1>
          <p className="text-lg md:text-xl text-zinc-400 mb-4 font-medium">
            Restaurant Floor Management Platform
          </p>
          <p className="text-base text-zinc-500 max-w-2xl mx-auto leading-relaxed mb-12">
            Полноценная веб-платформа для управления залом ресторана: от онлайн-бронирования
            гостей до аналитики в реальном времени и 3D-визуализации зала.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href={LIVE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-bold text-sm shadow-xl shadow-amber-500/25 hover:shadow-amber-500/40 hover:-translate-y-0.5 transition-all"
            >
              <Globe className="w-4 h-4" />
              Открыть приложение
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl border border-white/15 text-sm font-semibold text-zinc-300 hover:text-white hover:border-white/30 hover:bg-white/5 transition-all"
            >
              <Github className="w-4 h-4" />
              GitHub Repository
            </a>
          </div>
        </div>

        {/* Floating tags */}
        <div className="relative z-10 mt-16 flex flex-wrap justify-center gap-2">
          {["React 18", "TypeScript", "Node.js", "PostgreSQL", "Three.js", "WebSocket", "Drizzle ORM", "OpenAPI", "Tailwind CSS"].map(t => (
            <span key={t} className="px-3 py-1 rounded-full bg-white/5 border border-white/8 text-xs text-zinc-400">{t}</span>
          ))}
        </div>
      </section>

      {/* ── PROJECT OVERVIEW ───────────────────────────────────── */}
      <section className="py-20 px-6 border-t border-white/5">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { label: "Тип проекта", value: "B2B SaaS · Web App" },
              { label: "Стек", value: "React + Node.js + PostgreSQL" },
              { label: "Год", value: "2025–2026" },
            ].map(({ label, value }) => (
              <div key={label} className="p-6 rounded-3xl bg-white/3 border border-white/8">
                <p className="text-xs text-zinc-500 uppercase tracking-widest mb-2">{label}</p>
                <p className="text-white font-semibold">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ───────────────────────────────────────────── */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-amber-400 text-xs font-semibold tracking-widest uppercase mb-3">Функциональность</p>
            <h2 className="text-3xl md:text-4xl font-black text-white">Что умеет платформа</h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="p-6 rounded-3xl bg-white/3 border border-white/8 hover:bg-white/5 hover:border-white/15 transition-all group">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-4 group-hover:bg-amber-500/15 transition-colors">
                  <Icon className="w-5 h-5 text-amber-400" />
                </div>
                <h3 className="text-sm font-bold text-white mb-2">{title}</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SCREENS ────────────────────────────────────────────── */}
      <section className="py-24 px-6 bg-[#0d0d0d] border-y border-white/5">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-amber-400 text-xs font-semibold tracking-widest uppercase mb-3">Интерфейс</p>
            <h2 className="text-3xl md:text-4xl font-black text-white">Основные экраны</h2>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 mb-8 scrollbar-none">
            {screens.map((s, i) => (
              <button
                key={s.label}
                onClick={() => setActiveTab(i)}
                className={`shrink-0 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                  activeTab === i
                    ? "bg-amber-500 text-black"
                    : "bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {screens.map((s, i) => (
            <div
              key={s.label}
              className={`transition-all ${activeTab === i ? "block" : "hidden"}`}
            >
              <div className={`rounded-3xl bg-gradient-to-br ${s.color} border border-white/8 aspect-video flex flex-col items-center justify-center gap-4`}>
                <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center">
                  <s.icon className="w-8 h-8 text-amber-400" />
                </div>
                <div className="text-center">
                  <p className="text-white font-bold text-lg">{s.label}</p>
                  <p className="text-zinc-400 text-sm mt-1">{s.desc}</p>
                </div>
                <a
                  href={LIVE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-amber-400 border border-amber-400/30 px-4 py-2 rounded-xl hover:bg-amber-400/10 transition-colors"
                >
                  Открыть в приложении <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── TECH STACK ─────────────────────────────────────────── */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-amber-400 text-xs font-semibold tracking-widest uppercase mb-3">Технологии</p>
            <h2 className="text-3xl md:text-4xl font-black text-white">Стек</h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {techStack.map(({ cat, items }) => (
              <div key={cat} className="p-6 rounded-3xl bg-white/3 border border-white/8">
                <div className="flex items-center gap-2 mb-4">
                  <Code2 className="w-4 h-4 text-amber-400" />
                  <p className="text-xs font-bold text-zinc-300 uppercase tracking-wider">{cat}</p>
                </div>
                <ul className="space-y-2">
                  {items.map(item => (
                    <li key={item} className="flex items-center gap-2 text-sm text-zinc-400">
                      <Check className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ARCHITECTURE ───────────────────────────────────────── */}
      <section className="py-24 px-6 bg-[#0d0d0d] border-y border-white/5">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-amber-400 text-xs font-semibold tracking-widest uppercase mb-3">Архитектура</p>
            <h2 className="text-3xl md:text-4xl font-black text-white">Как устроен проект</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Monitor,
                title: "Frontend",
                color: "text-blue-400",
                bg: "bg-blue-500/10 border-blue-500/20",
                items: [
                  "React 18 + Vite + TypeScript",
                  "Tailwind CSS + Radix UI (shadcn)",
                  "React Query (кэш и синхронизация)",
                  "Wouter (роутинг)",
                  "Three.js (3D-режим зала)",
                  "Auto-generated OpenAPI hooks (Orval)",
                ],
              },
              {
                icon: Zap,
                title: "API Server",
                color: "text-amber-400",
                bg: "bg-amber-500/10 border-amber-500/20",
                items: [
                  "Express 5 + TypeScript",
                  "REST API (OpenAPI 3.1 spec)",
                  "WebSocket real-time события",
                  "Zod validation на каждом роуте",
                  "JWT-like Bearer токены",
                  "CSV/JSON export бронирований",
                ],
              },
              {
                icon: Database,
                title: "Database",
                color: "text-emerald-400",
                bg: "bg-emerald-500/10 border-emerald-500/20",
                items: [
                  "PostgreSQL (Replit managed)",
                  "Drizzle ORM + Drizzle Kit",
                  "5 таблиц: users, tables,",
                  "reservations, menu_categories,",
                  "menu_items",
                  "Schema-first с миграциями",
                ],
              },
            ].map(({ icon: Icon, title, color, bg, items }) => (
              <div key={title} className="p-6 rounded-3xl bg-white/3 border border-white/8">
                <div className={`w-10 h-10 rounded-xl ${bg} border flex items-center justify-center mb-4`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <h3 className="text-white font-bold mb-3">{title}</h3>
                <ul className="space-y-1.5">
                  {items.map(item => (
                    <li key={item} className="text-xs text-zinc-400 leading-relaxed">{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────────────── */}
      <section className="py-24 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-black text-white mb-4">
            Хотите увидеть в деле?
          </h2>
          <p className="text-zinc-400 mb-8">
            Откройте живое приложение или изучите исходный код на GitHub.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href={LIVE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-bold shadow-xl shadow-amber-500/25 hover:shadow-amber-500/40 hover:-translate-y-0.5 transition-all"
            >
              <Globe className="w-5 h-5" />
              Открыть LuxeResto
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl border border-white/15 font-semibold text-zinc-300 hover:text-white hover:border-white/30 hover:bg-white/5 transition-all"
            >
              <Github className="w-5 h-5" />
              GitHub
            </a>
          </div>
        </div>
      </section>

      {/* ── FOOTER ─────────────────────────────────────────────── */}
      <footer className="border-t border-white/5 py-8 px-6 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <UtensilsCrossed className="w-4 h-4 text-amber-400" />
          <span className="font-black text-sm">LUXE<span className="text-amber-400">RESTO</span></span>
        </div>
        <p className="text-zinc-600 text-xs">Restaurant Floor Management Platform · 2025–2026</p>
      </footer>
    </div>
  );
}
