import React, { useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useAppAuth } from "@/hooks/use-app-auth";
import {
  UtensilsCrossed, MapPin, Clock, Phone, Star, ChevronRight,
  CalendarDays, BookOpen, LogIn, UserPlus, Wifi, Award
} from "lucide-react";

export function Home() {
  const { user, isLoading } = useAppAuth();
  const [, setLocation] = useLocation();
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isLoading && user) {
      setLocation(user.role === "staff" ? "/staff" : "/admin");
    }
  }, [user, isLoading, setLocation]);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const onScroll = () => {
      const y = window.scrollY;
      hero.style.transform = `translateY(${y * 0.4}px)`;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (user) return null;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white overflow-x-hidden">

      {/* ── HERO / HEADER ──────────────────────────────────────────── */}
      <section className="relative h-screen flex flex-col overflow-hidden">

        {/* Parallax background */}
        <div
          ref={heroRef}
          className="absolute inset-0 z-0 scale-110 bg-cover bg-center will-change-transform"
          style={{ backgroundImage: `url(${import.meta.env.BASE_URL}images/hero-bg.png)` }}
        />
        {/* Gradient overlays */}
        <div className="absolute inset-0 z-0 bg-gradient-to-b from-black/70 via-black/40 to-black/90" />
        <div className="absolute inset-0 z-0 bg-gradient-to-r from-black/60 via-transparent to-black/30" />

        {/* ── Top navigation bar ───────────────────────────── */}
        <header className="relative z-20 flex items-center justify-between px-6 md:px-12 py-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/20 border border-primary/40 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <UtensilsCrossed className="w-5 h-5 text-primary" />
            </div>
            <span className="text-xl font-display font-bold tracking-tight">
              LUXE<span className="text-primary">RESTO</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-1">
            {[
              { label: "Меню", icon: BookOpen, href: "/menu" },
              { label: "Забронировать", icon: CalendarDays, href: "/booking" },
            ].map(({ label, icon: Icon, href }) => (
              <button
                key={href}
                onClick={() => setLocation(href)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-zinc-300 hover:text-white hover:bg-white/10 transition-all"
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setLocation("/login")}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-zinc-300 border border-white/15 hover:border-white/30 hover:text-white backdrop-blur-sm transition-all"
            >
              <LogIn className="w-4 h-4" />
              <span className="hidden sm:inline">Войти</span>
            </button>
            <button
              onClick={() => setLocation("/register")}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold bg-gradient-to-r from-primary to-amber-500 text-black shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all"
            >
              <UserPlus className="w-4 h-4" />
              <span className="hidden sm:inline">Регистрация</span>
            </button>
          </div>
        </header>

        {/* ── Hero content ─────────────────────────────────── */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/15 border border-primary/30 text-primary text-xs font-semibold tracking-widest uppercase mb-6 backdrop-blur-sm">
            <Star className="w-3 h-3 fill-primary" />
            Ресторан премиум класса
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-display font-black tracking-tight leading-none mb-6">
            LUXE<span className="text-primary">RESTO</span>
          </h1>

          <p className="text-base md:text-lg text-zinc-300 max-w-xl mb-10 leading-relaxed">
            Незабываемые вечера, изысканная кухня и безупречный сервис.<br />
            Забронируйте столик и погрузитесь в атмосферу роскоши.
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => setLocation("/booking")}
              className="group flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-primary to-amber-500 text-black font-bold text-sm shadow-xl shadow-primary/30 hover:shadow-primary/50 hover:-translate-y-1 active:translate-y-0 transition-all duration-300"
            >
              <CalendarDays className="w-5 h-5" />
              Забронировать столик
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => setLocation("/menu")}
              className="flex items-center justify-center gap-2 px-8 py-4 rounded-2xl border border-white/20 text-white font-semibold text-sm backdrop-blur-sm hover:bg-white/10 hover:border-white/40 hover:-translate-y-1 transition-all duration-300"
            >
              <BookOpen className="w-5 h-5" />
              Посмотреть меню
            </button>
          </div>
        </div>

        {/* ── Bottom info chips ─────────────────────────────── */}
        <div className="relative z-10 flex flex-wrap justify-center gap-3 px-6 pb-12">
          {[
            { icon: MapPin, text: "ул. Гурьянова, 31" },
            { icon: Clock, text: "12:00 – 00:00 · Ежедневно" },
            { icon: Phone, text: "+7 (495) 000-00-00" },
            { icon: Wifi, text: "Бесплатный Wi-Fi" },
          ].map(({ icon: Icon, text }) => (
            <div
              key={text}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-black/40 border border-white/10 text-xs text-zinc-300 backdrop-blur-sm"
            >
              <Icon className="w-3.5 h-3.5 text-primary shrink-0" />
              {text}
            </div>
          ))}
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1 animate-bounce opacity-50">
          <div className="w-px h-8 bg-gradient-to-b from-transparent to-white" />
        </div>
      </section>

      {/* ── GUEST ACTIONS ──────────────────────────────────────────── */}
      <section className="py-24 px-6 bg-[#0a0a0a]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-primary text-xs font-semibold tracking-widest uppercase mb-3">Для гостей</p>
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white">Всё, что вам нужно</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: CalendarDays,
                title: "Бронирование",
                desc: "Выберите столик на интерактивной карте зала и забронируйте на удобное время.",
                cta: "Выбрать столик",
                href: "/booking",
                accent: true,
              },
              {
                icon: BookOpen,
                title: "Меню",
                desc: "Ознакомьтесь с нашим меню: блюда от шеф-повара, напитки и фирменные десерты.",
                cta: "Открыть меню",
                href: "/menu",
              },
              {
                icon: Phone,
                title: "Моя бронь",
                desc: "Уже забронировали? Проверьте статус и детали вашей брони по номеру телефона.",
                cta: "Найти бронь",
                href: "/booking",
              },
            ].map(({ icon: Icon, title, desc, cta, href, accent }) => (
              <div
                key={title}
                onClick={() => setLocation(href)}
                className={`group relative p-8 rounded-3xl border cursor-pointer transition-all duration-300 hover:-translate-y-1 ${
                  accent
                    ? "bg-primary/5 border-primary/30 hover:bg-primary/10 hover:border-primary/50"
                    : "bg-white/3 border-white/8 hover:bg-white/6 hover:border-white/15"
                }`}
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-5 ${
                  accent ? "bg-primary/15 border border-primary/30" : "bg-white/5 border border-white/10"
                }`}>
                  <Icon className={`w-6 h-6 ${accent ? "text-primary" : "text-zinc-300"}`} />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed mb-6">{desc}</p>
                <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${accent ? "text-primary" : "text-zinc-300"} group-hover:gap-2.5 transition-all`}>
                  {cta}
                  <ChevronRight className="w-4 h-4" />
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ───────────────────────────────────────────────── */}
      <section className="py-20 px-6 bg-[#0d0d0d] border-y border-white/5">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-primary text-xs font-semibold tracking-widest uppercase mb-3">Почему мы</p>
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-6 leading-tight">
              Технологии в сервисе<br />гастрономии
            </h2>
            <p className="text-zinc-400 leading-relaxed mb-8">
              Наша платформа объединяет онлайн-бронирование, интерактивную карту зала
              и цифровое меню — всё для того, чтобы ваш визит был безупречным.
            </p>
            <div className="space-y-3">
              {[
                "Онлайн-бронирование без звонков",
                "Интерактивная карта зала в реальном времени",
                "Цифровое меню с фото и составом блюд",
                "QR-код для быстрого доступа",
                "Мгновенное подтверждение брони",
              ].map(f => (
                <div key={f} className="flex items-center gap-3 text-sm text-zinc-300">
                  <div className="w-5 h-5 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center shrink-0">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                  </div>
                  {f}
                </div>
              ))}
            </div>
          </div>
          <div className="relative aspect-[4/3] rounded-3xl overflow-hidden border border-white/8">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${import.meta.env.BASE_URL}restaurant-layout.jpg)` }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6">
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-black/60 border border-white/10 backdrop-blur-sm">
                <Award className="w-8 h-8 text-primary shrink-0" />
                <div>
                  <p className="text-white font-semibold text-sm">Зал на 120 мест</p>
                  <p className="text-zinc-400 text-xs">Банкеты · Бизнес-ланчи · Романтические ужины</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── STAFF LOGIN SECTION ─────────────────────────────────────── */}
      <section className="py-16 px-6 bg-[#0a0a0a]">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-zinc-500 text-sm mb-3">Вы сотрудник ресторана?</p>
          <button
            onClick={() => setLocation("/login")}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-white/10 text-sm font-semibold text-zinc-300 hover:text-white hover:border-white/25 hover:bg-white/5 transition-all"
          >
            <LogIn className="w-4 h-4" />
            Войти в систему управления
          </button>
        </div>
      </section>

      {/* ── FOOTER ─────────────────────────────────────────────────── */}
      <footer className="border-t border-white/5 py-8 px-6 text-center">
        <div className="flex items-center justify-center gap-2 mb-3">
          <UtensilsCrossed className="w-4 h-4 text-primary" />
          <span className="font-display font-bold text-sm">LUXE<span className="text-primary">RESTO</span></span>
        </div>
        <p className="text-zinc-600 text-xs">© 2026 LuxeResto. Все права защищены.</p>
      </footer>
    </div>
  );
}
