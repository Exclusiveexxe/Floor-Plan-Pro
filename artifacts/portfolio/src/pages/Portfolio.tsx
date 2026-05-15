import React, { useState } from "react";
import {
  UtensilsCrossed, Monitor, Database, Zap, Users, BarChart3, MapPin,
  Code2, Globe, Github, ExternalLink, ChevronRight, Star, Shield,
  Smartphone, CalendarDays, BookOpen, Layers, Check, ArrowUpRight,
  Wifi, Lock, TrendingUp, Activity
} from "lucide-react";

const LIVE_URL = "/";
const GITHUB_URL = "https://github.com/Exclusiveexxe/Floor-Plan-Pro";

const techStack = [
  { cat: "Frontend", color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20", items: ["React 18 + Vite", "TypeScript 5", "Tailwind CSS v4", "Radix UI / shadcn", "React Query v5", "Three.js + WebGL"] },
  { cat: "Backend", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20", items: ["Node.js + Express 5", "TypeScript", "WebSocket (ws)", "OpenAPI 3.1 spec", "JWT Bearer tokens", "Zod validation"] },
  { cat: "Database", color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20", items: ["PostgreSQL 16", "Drizzle ORM", "Drizzle Kit CLI", "Parameterized queries", "5 core tables", "Schema migrations"] },
  { cat: "Tooling", color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/20", items: ["pnpm Workspaces", "Orval Codegen", "esbuild / tsx", "TypeScript refs", "Shared packages", "ESLint + Prettier"] },
];

const features = [
  { icon: MapPin,      title: "Интерактивная карта зала", desc: "2D drag-and-drop схема с реальным временем статусов. Цветовое кодирование: свободен / занят / бронь / уборка.", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20" },
  { icon: Layers,      title: "3D-визуализация",           desc: "Three.js рендеринг зала с изометрической камерой, освещением и кликабельными столиками.",                   color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/20" },
  { icon: CalendarDays,title: "Онлайн-бронирование",       desc: "Гостевая форма: выбор столика, даты, времени, подтверждение по телефону и поиск своей брони.",             color: "text-blue-400",   bg: "bg-blue-500/10 border-blue-500/20" },
  { icon: BookOpen,    title: "Цифровое меню",              desc: "Категории, поиск, фотографии, аллергены, вес, метки «хит» — доступны гостям без авторизации.",             color: "text-emerald-400",bg: "bg-emerald-500/10 border-emerald-500/20" },
  { icon: BarChart3,   title: "Аналитика",                  desc: "Пиковые часы, популярные столики, загруженность зала, экспорт данных в CSV или JSON.",                     color: "text-rose-400",   bg: "bg-rose-500/10 border-rose-500/20" },
  { icon: Wifi,        title: "WebSocket Real-time",        desc: "Мгновенное обновление статусов между вкладками и устройствами — без перезагрузки страницы.",               color: "text-cyan-400",   bg: "bg-cyan-500/10 border-cyan-500/20" },
  { icon: Users,       title: "Роли и доступ",              desc: "Admin / Manager / Staff — каждая роль видит только свой интерфейс и доступные действия.",                  color: "text-orange-400", bg: "bg-orange-500/10 border-orange-500/20" },
  { icon: Shield,      title: "Безопасность",               desc: "Drizzle parameterized queries, JWT-like токены, Zod-валидация на каждом эндпоинте API.",                   color: "text-lime-400",   bg: "bg-lime-500/10 border-lime-500/20" },
];

const screens = [
  { label: "Лендинг", sub: "Главная страница для гостей", color: "from-amber-500/15 to-yellow-700/10", icon: Globe,
    bullets: ["Parallax-герой с фото ресторана", "Навигация: Меню, Бронь, Войти", "Описание ресторана и контакты", "CTA кнопки для гостей"] },
  { label: "Карта зала", sub: "Интерактивная схема столиков", color: "from-blue-500/15 to-indigo-700/10", icon: MapPin,
    bullets: ["2D схема с drag-and-drop", "Цветовой статус каждого стола", "Клик → бронирование", "Live-обновления через WebSocket"] },
  { label: "3D-режим", sub: "Three.js визуализация зала", color: "from-purple-500/15 to-violet-700/10", icon: Layers,
    bullets: ["Изометрическая камера", "Orbit controls (вращение)", "Кликабельные столики", "Цвета статусов в 3D-пространстве"] },
  { label: "Меню гостя", sub: "Онлайн-меню без авторизации", color: "from-emerald-500/15 to-green-700/10", icon: BookOpen,
    bullets: ["Категории и поиск блюд", "Фотографии, аллергены, вес", "Метки «Хит продаж»", "Цены с форматированием ₽"] },
  { label: "Бронирование", sub: "Полный флоу резервации стола", color: "from-rose-500/15 to-red-700/10", icon: CalendarDays,
    bullets: ["Выбор столика на схеме", "Форма: имя, телефон, дата", "Подтверждение с деталями", "Поиск своей брони по телефону"] },
  { label: "Аналитика", sub: "Дашборд для менеджера", color: "from-orange-500/15 to-amber-700/10", icon: BarChart3,
    bullets: ["Пиковые часы загрузки", "Рейтинг популярных столиков", "Воронка броней по дням", "Экспорт CSV / JSON"] },
];

const stats = [
  { value: "5+", label: "Модулей приложения", icon: Layers },
  { value: "20+", label: "API эндпоинтов",    icon: Zap },
  { value: "∞",  label: "Real-time обновлений",icon: Activity },
  { value: "3",  label: "Роли пользователей",  icon: Users },
];

export function Portfolio() {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <div className="min-h-screen bg-[#070707] text-white font-sans antialiased overflow-x-hidden">

      {/* ── NAV ────────────────────────────────────────────────── */}
      <nav className="sticky top-0 z-50 border-b border-white/6 bg-[#070707]/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 flex items-center h-14 gap-4">
          <div className="flex items-center gap-2.5 mr-auto">
            <div className="w-8 h-8 bg-amber-500/15 border border-amber-500/30 rounded-lg flex items-center justify-center">
              <UtensilsCrossed className="w-4 h-4 text-amber-400" />
            </div>
            <span className="font-black text-sm tracking-tight">LUXE<span className="text-amber-400">RESTO</span></span>
          </div>
          <a href={LIVE_URL} className="hidden md:flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white transition-colors">
            <Globe className="w-3.5 h-3.5" />Приложение
          </a>
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer"
             className="hidden md:flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white transition-colors">
            <Github className="w-3.5 h-3.5" />GitHub
          </a>
          <a href={LIVE_URL}
             className="inline-flex items-center gap-1.5 text-xs font-bold bg-amber-500 text-black px-4 py-2 rounded-xl hover:bg-amber-400 transition-colors">
            Открыть <ArrowUpRight className="w-3 h-3" />
          </a>
        </div>
      </nav>

      {/* ── HERO ──────────────────────────────────────────────── */}
      <section className="relative min-h-[90vh] flex flex-col items-center justify-center px-6 py-24 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(212,175,55,0.14),transparent)]" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2240%22%20height%3D%2240%22%20viewBox%3D%220%200%2040%2040%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cg%20fill%3D%22none%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.018%22%3E%3Ccircle%20cx%3D%221%22%20cy%3D%221%22%20r%3D%221%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')]" />

        <div className="relative z-10 text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-400 text-xs font-bold tracking-widest uppercase mb-8">
            <Star className="w-3 h-3 fill-amber-400" />
            Full-stack · SaaS · Restaurant Tech
          </div>

          <div className="flex items-center justify-center mb-6">
            <div className="w-20 h-20 bg-amber-500/12 border border-amber-500/25 rounded-3xl flex items-center justify-center shadow-[0_0_60px_rgba(212,175,55,0.18)]">
              <UtensilsCrossed className="w-10 h-10 text-amber-400" />
            </div>
          </div>

          <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-none mb-4">
            LUXE<span className="text-amber-400">RESTO</span>
          </h1>
          <p className="text-lg md:text-2xl text-zinc-300 mb-3 font-semibold">
            Restaurant Floor Management Platform
          </p>
          <p className="text-base text-zinc-500 max-w-2xl mx-auto leading-relaxed mb-10">
            Полноценная веб-платформа для управления залом ресторана: от онлайн-бронирования
            гостей до аналитики в реальном времени и 3D-визуализации.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a href={LIVE_URL}
               className="group inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-bold text-sm shadow-xl shadow-amber-500/30 hover:shadow-amber-500/50 hover:-translate-y-0.5 transition-all">
              <Globe className="w-4 h-4" />
              Открыть приложение
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer"
               className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl border border-white/15 text-sm font-semibold text-zinc-300 hover:text-white hover:border-white/30 hover:bg-white/5 transition-all">
              <Github className="w-4 h-4" />
              Исходный код
            </a>
          </div>
        </div>

        <div className="relative z-10 mt-16 flex flex-wrap justify-center gap-2 max-w-3xl mx-auto">
          {["React 18", "TypeScript", "Node.js / Express 5", "PostgreSQL", "Three.js", "WebSocket", "Drizzle ORM", "OpenAPI 3.1", "Tailwind CSS v4", "pnpm Workspaces"].map(t => (
            <span key={t} className="px-3 py-1 rounded-full bg-white/4 border border-white/8 text-xs text-zinc-400 hover:border-amber-500/30 hover:text-amber-300/70 transition-colors cursor-default">{t}</span>
          ))}
        </div>
      </section>

      {/* ── STATS ──────────────────────────────────────────────── */}
      <section className="py-12 px-6 border-y border-white/5 bg-white/[0.02]">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map(({ value, label, icon: Icon }) => (
            <div key={label} className="text-center">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto mb-3">
                <Icon className="w-5 h-5 text-amber-400" />
              </div>
              <p className="text-3xl font-black text-white mb-1">{value}</p>
              <p className="text-xs text-zinc-500">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ───────────────────────────────────────────── */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-amber-400 text-xs font-bold tracking-widest uppercase mb-3">Функциональность</p>
            <h2 className="text-4xl md:text-5xl font-black text-white">Что умеет платформа</h2>
            <p className="text-zinc-500 mt-4 max-w-xl mx-auto">8 модулей, каждый из которых решает реальную задачу управления рестораном</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map(({ icon: Icon, title, desc, color, bg }) => (
              <div key={title} className="p-6 rounded-3xl bg-white/[0.03] border border-white/8 hover:bg-white/6 hover:border-white/15 transition-all group cursor-default">
                <div className={`w-10 h-10 rounded-xl ${bg} border flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <h3 className="text-sm font-bold text-white mb-2 leading-snug">{title}</h3>
                <p className="text-xs text-zinc-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SCREENS ────────────────────────────────────────────── */}
      <section className="py-24 px-6 bg-[#0c0c0c] border-y border-white/5">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-amber-400 text-xs font-bold tracking-widest uppercase mb-3">Интерфейс</p>
            <h2 className="text-4xl md:text-5xl font-black text-white">Основные экраны</h2>
            <p className="text-zinc-500 mt-4">Навигируйте по разделам — каждый открывается в приложении</p>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 mb-8 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {screens.map((s, i) => (
              <button key={s.label} onClick={() => setActiveTab(i)}
                className={`shrink-0 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === i ? "bg-amber-500 text-black shadow-lg shadow-amber-500/30" : "bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10"
                }`}>
                {s.label}
              </button>
            ))}
          </div>

          {screens.map((s, i) => (
            <div key={s.label} className={activeTab === i ? "block" : "hidden"}>
              {/* Browser chrome mockup */}
              <div className="rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                {/* Title bar */}
                <div className="bg-zinc-900 px-4 py-3 flex items-center gap-3 border-b border-white/5">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-rose-500/70" />
                    <div className="w-3 h-3 rounded-full bg-amber-500/70" />
                    <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
                  </div>
                  <div className="flex-1 bg-black/40 rounded-lg px-4 py-1.5 text-xs text-zinc-500 font-mono">
                    luxeresto.app/{s.label.toLowerCase().replace(/[^a-z]/g, "")}
                  </div>
                  <div className="w-4 h-4 text-zinc-600">
                    <s.icon className="w-4 h-4" />
                  </div>
                </div>

                {/* Screen content */}
                <div className={`bg-gradient-to-br ${s.color} aspect-video flex flex-col md:flex-row items-center justify-center gap-8 p-8 md:p-12`}>
                  <div className="flex flex-col items-center md:items-start text-center md:text-left">
                    <div className="w-20 h-20 rounded-3xl bg-white/10 border border-white/20 flex items-center justify-center mb-5 shadow-xl">
                      <s.icon className="w-10 h-10 text-amber-400" />
                    </div>
                    <p className="text-xs font-bold tracking-widest uppercase text-amber-400/70 mb-2">Экран</p>
                    <p className="text-white font-black text-2xl md:text-3xl mb-2">{s.label}</p>
                    <p className="text-zinc-400 text-sm mb-6">{s.sub}</p>
                    <a href={LIVE_URL}
                       className="inline-flex items-center gap-2 text-xs font-bold text-black bg-amber-500 px-5 py-2.5 rounded-xl hover:bg-amber-400 transition-colors shadow-lg shadow-amber-500/30">
                      Открыть <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  <div className="hidden md:block w-px h-32 bg-white/10" />

                  <ul className="space-y-3">
                    {s.bullets.map(b => (
                      <li key={b} className="flex items-center gap-3 text-sm text-zinc-300">
                        <div className="w-5 h-5 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3 text-amber-400" />
                        </div>
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── TECH STACK ─────────────────────────────────────────── */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-amber-400 text-xs font-bold tracking-widest uppercase mb-3">Технологии</p>
            <h2 className="text-4xl md:text-5xl font-black text-white">Tech Stack</h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {techStack.map(({ cat, items, color, bg }) => (
              <div key={cat} className="p-6 rounded-3xl bg-white/[0.03] border border-white/8 hover:border-white/14 transition-all">
                <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl ${bg} border mb-5`}>
                  <Code2 className={`w-3.5 h-3.5 ${color}`} />
                  <p className={`text-xs font-bold uppercase tracking-wider ${color}`}>{cat}</p>
                </div>
                <ul className="space-y-2.5">
                  {items.map(item => (
                    <li key={item} className="flex items-center gap-2.5 text-sm text-zinc-400 hover:text-zinc-300 transition-colors">
                      <Check className="w-3.5 h-3.5 text-amber-500/70 shrink-0" />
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
      <section className="py-24 px-6 bg-[#0c0c0c] border-y border-white/5">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-amber-400 text-xs font-bold tracking-widest uppercase mb-3">Архитектура</p>
            <h2 className="text-4xl md:text-5xl font-black text-white">Как устроен проект</h2>
            <p className="text-zinc-500 mt-4">pnpm monorepo — три независимых пакета с общим типизированным клиентом</p>
          </div>

          <div className="grid md:grid-cols-3 gap-5 mb-10">
            {[
              { icon: Monitor, title: "Frontend", color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20",
                items: ["React 18 + Vite + TypeScript", "Tailwind CSS v4 + Radix UI", "React Query (кэш и sync)", "Wouter (роутинг без next)", "Three.js (3D-режим зала)", "Orval: auto OpenAPI hooks"] },
              { icon: Zap, title: "API Server", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20",
                items: ["Express 5 + TypeScript", "REST API + OpenAPI 3.1", "WebSocket real-time", "Zod на каждом роуте", "JWT Bearer-токены", "CSV/JSON export"] },
              { icon: Database, title: "Database", color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20",
                items: ["PostgreSQL 16 (managed)", "Drizzle ORM + Kit", "users, tables, reservations", "menu_categories, menu_items", "Schema-first с миграциями", "Parameterized queries"] },
            ].map(({ icon: Icon, title, color, bg, items }) => (
              <div key={title} className="p-6 rounded-3xl bg-white/[0.03] border border-white/8">
                <div className={`w-10 h-10 rounded-xl ${bg} border flex items-center justify-center mb-4`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <h3 className={`font-black mb-4 text-lg ${color}`}>{title}</h3>
                <ul className="space-y-2">
                  {items.map(item => (
                    <li key={item} className="flex items-start gap-2 text-xs text-zinc-400">
                      <div className="w-1 h-1 rounded-full bg-zinc-600 mt-1.5 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Monorepo diagram */}
          <div className="rounded-3xl bg-black/40 border border-white/8 p-6 font-mono text-xs overflow-x-auto">
            <p className="text-zinc-300 mb-3 font-bold text-sm font-sans">📁 Структура монорепо</p>
            <pre className="text-zinc-500 leading-relaxed">{`/workspace
├── artifacts/
│   ├── restaurant-platform/    ← React + Vite frontend
│   ├── api-server/             ← Express 5 backend
│   └── portfolio/              ← Этот сайт
├── packages/
│   ├── api-client/             ← Сгенерированный OpenAPI клиент
│   └── api-client-react/       ← React Query хуки (Orval)
└── pnpm-workspace.yaml`}</pre>
          </div>
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────────────── */}
      <section className="py-24 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <div className="w-16 h-16 bg-amber-500/12 border border-amber-500/25 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-[0_0_40px_rgba(212,175,55,0.15)]">
            <TrendingUp className="w-8 h-8 text-amber-400" />
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
            Хотите увидеть в деле?
          </h2>
          <p className="text-zinc-400 mb-8 leading-relaxed">
            Откройте живое приложение прямо сейчас или изучите исходный код на GitHub.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a href={LIVE_URL}
               className="group inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-bold shadow-xl shadow-amber-500/30 hover:shadow-amber-500/50 hover:-translate-y-0.5 transition-all">
              <Globe className="w-5 h-5" />
              Открыть LuxeResto
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer"
               className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl border border-white/15 font-semibold text-zinc-300 hover:text-white hover:border-white/30 hover:bg-white/5 transition-all">
              <Github className="w-5 h-5" />
              GitHub
            </a>
          </div>
        </div>
      </section>

      {/* ── FOOTER ─────────────────────────────────────────────── */}
      <footer className="border-t border-white/5 py-8 px-6">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <UtensilsCrossed className="w-4 h-4 text-amber-400" />
            <span className="font-black text-sm">LUXE<span className="text-amber-400">RESTO</span></span>
            <span className="text-zinc-700 text-xs ml-2">Restaurant Floor Management Platform</span>
          </div>
          <div className="flex items-center gap-4">
            <a href={LIVE_URL} className="text-zinc-600 hover:text-zinc-400 text-xs transition-colors">Приложение</a>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="text-zinc-600 hover:text-zinc-400 text-xs transition-colors">GitHub</a>
            <span className="text-zinc-700 text-xs">2025–2026</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
