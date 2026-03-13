import React, { useState, useEffect } from "react";
import { useListTables } from "@workspace/api-client-react";
import { FloorMap } from "@/components/map/FloorMap";
import { ReservationModal } from "@/components/modals/ReservationModal";
import { UtensilsCrossed, MapPin, BookOpen, Phone, ChevronRight, Star, Clock, Users } from "lucide-react";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";

type GuestTab = "map" | "menu" | "lookup";

export function CustomerBooking() {
  const [, setLocation] = useLocation();
  const [tab, setTab] = useState<GuestTab>("map");
  const [selectedTable, setSelectedTable] = useState<any>(null);
  const [menu, setMenu] = useState<any[]>([]);
  const [menuSearch, setMenuSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<number | null>(null);
  const [lookupPhone, setLookupPhone] = useState("");
  const [lookupResults, setLookupResults] = useState<any[] | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);

  const search = typeof window !== "undefined" ? window.location.search : "";
  const requestedTableId = new URLSearchParams(search).get("table");

  const { data: rawTables = [], isLoading } = useListTables({ query: { refetchInterval: 10000 } });

  // Map occupied/cleaning → reserved so guests can't book them
  const tables = rawTables.map((t: any) =>
    t.status === "occupied" || t.status === "cleaning" ? { ...t, status: "reserved" } : t
  );

  useEffect(() => {
    if (requestedTableId && tables.length > 0 && !selectedTable) {
      const t = tables.find((t: any) => t.tableId === requestedTableId);
      if (t && t.status === "available") setSelectedTable(t);
    }
  }, [tables]);

  useEffect(() => {
    if (tab === "menu" && menu.length === 0) {
      fetch("/api/menu/").then(r => r.json()).then(data => {
        setMenu(data);
        if (data.length > 0) setActiveCategory(data[0].id);
      }).catch(() => {});
    }
  }, [tab]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupPhone.trim()) return;
    setLookupLoading(true);
    try {
      const res = await fetch(`/api/reservations/?phone=${encodeURIComponent(lookupPhone.trim())}`);
      const data = await res.json();
      setLookupResults(Array.isArray(data) ? data : []);
    } catch {
      setLookupResults([]);
    } finally {
      setLookupLoading(false);
    }
  };

  const availableCount = tables.filter((t: any) => t.status === "available").length;

  const filteredMenu = activeCategory === null
    ? menu
    : menu.filter(c => c.id === activeCategory);

  return (
    <div className="min-h-screen bg-background text-white">
      {/* ── Hero ── */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center opacity-35"
             style={{ backgroundImage: "url(/restaurant-layout.jpg)" }} />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-background/60 to-background" />

        <div className="relative z-10 pt-10 pb-8 px-4 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 mb-4">
            <UtensilsCrossed className="w-7 h-7 text-primary" />
            <span className="text-2xl md:text-3xl font-display font-bold">LUXE<span className="text-primary">RESTO</span></span>
          </div>
          <h1 className="text-3xl md:text-5xl font-display font-bold mb-3">
            Забронируйте столик
          </h1>
          <p className="text-zinc-400 text-base md:text-lg mb-5 max-w-md mx-auto">
            Выберите удобное время и место для незабываемого ужина
          </p>

          {/* Info chips */}
          <div className="flex flex-wrap justify-center gap-3">
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur rounded-full px-4 py-2 text-sm">
              <MapPin className="w-4 h-4 text-primary" />
              <span className="text-zinc-300">ул. Арбат, 24, Москва</span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur rounded-full px-4 py-2 text-sm">
              <Clock className="w-4 h-4 text-primary" />
              <span className="text-zinc-300">17:00 – 23:00</span>
            </div>
            <div className="flex items-center gap-2 bg-emerald-500/20 backdrop-blur rounded-full px-4 py-2 text-sm border border-emerald-500/30">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-emerald-300">{availableCount} столиков свободно</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Tab navigation ── */}
      <div className="sticky top-0 z-30 bg-background/90 backdrop-blur border-b border-white/10">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex gap-1 py-2">
            {([
              { key: "map",    icon: MapPin,   label: "Выбрать столик" },
              { key: "menu",   icon: BookOpen, label: "Меню" },
              { key: "lookup", icon: Phone,    label: "Моя бронь" },
            ] as { key: GuestTab; icon: any; label: string }[]).map(({ key, icon: Icon, label }) => (
              <button key={key} onClick={() => setTab(key)}
                className={cn("flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all",
                  tab === key ? "bg-primary text-black" : "text-zinc-500 hover:text-white hover:bg-white/5")}>
                <Icon className="w-4 h-4" />{label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">

        {/* ── SELECT TABLE TAB ── */}
        {tab === "map" && (
          <div>
            <div className="text-center mb-6">
              <p className="text-zinc-400 text-sm">
                Нажмите на <span className="text-emerald-400 font-semibold">зелёный столик</span> чтобы забронировать его
              </p>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <FloorMap tables={tables} onTableClick={t => { if (t.status === "available") setSelectedTable(t); }} readOnly />
            )}

            {/* Legend */}
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { color: "bg-emerald-500", label: "Свободен",     sub: "Можно забронировать" },
                { color: "bg-rose-500",    label: "Занят",        sub: "Уже забронирован" },
                { color: "bg-zinc-500",    label: "Занят гостями",sub: "В данный момент" },
                { color: "bg-blue-500",    label: "Уборка",       sub: "Временно недоступен" },
              ].map(({ color, label, sub }) => (
                <div key={label} className="glass-panel rounded-xl p-3 flex items-start gap-3 border border-white/5">
                  <div className={cn("w-3 h-3 rounded-full mt-0.5 shrink-0", color)} />
                  <div>
                    <p className="text-xs font-semibold text-white">{label}</p>
                    <p className="text-[11px] text-zinc-600">{sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── MENU TAB ── */}
        {tab === "menu" && (
          <div>
            {/* Search */}
            <div className="relative mb-5">
              <BookOpen className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input value={menuSearch} onChange={e => setMenuSearch(e.target.value)}
                placeholder="Найти блюдо..."
                className="input-field pl-11 rounded-2xl" />
            </div>

            {/* Category pills */}
            <div className="flex gap-2 overflow-x-auto pb-3 mb-5 scrollbar-hide">
              <button onClick={() => setActiveCategory(null)}
                className={cn("shrink-0 px-4 py-1.5 rounded-full text-sm font-semibold border transition-all",
                  activeCategory === null ? "bg-primary text-black border-primary" : "bg-white/5 text-zinc-400 border-white/10 hover:text-white")}>
                Всё
              </button>
              {menu.map(cat => (
                <button key={cat.id} onClick={() => setActiveCategory(cat.id)}
                  className={cn("shrink-0 flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold border transition-all",
                    activeCategory === cat.id ? "bg-primary text-black border-primary" : "bg-white/5 text-zinc-400 border-white/10 hover:text-white")}>
                  {cat.emoji} {cat.name}
                </button>
              ))}
            </div>

            {menu.length === 0 ? (
              <div className="flex justify-center py-16">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <div className="space-y-8">
                {filteredMenu.map(cat => {
                  const items = cat.items.filter((i: any) =>
                    !menuSearch || i.name.toLowerCase().includes(menuSearch.toLowerCase())
                  );
                  if (items.length === 0) return null;
                  return (
                    <section key={cat.id}>
                      <h2 className="text-xl font-display font-bold mb-4 flex items-center gap-2">
                        <span>{cat.emoji}</span>{cat.name}
                      </h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {items.map((item: any) => (
                          <div key={item.id} className={cn(
                            "glass-panel rounded-2xl overflow-hidden border border-white/8 hover:border-primary/30 transition-all",
                            !item.isAvailable && "opacity-50"
                          )}>
                            <div className="h-36 bg-gradient-to-br from-amber-900/30 to-zinc-900 flex items-center justify-center text-4xl">
                              {cat.emoji}
                            </div>
                            <div className="p-4">
                              <div className="flex items-start justify-between gap-2 mb-1">
                                <h3 className="font-semibold text-white text-sm leading-snug">{item.name}</h3>
                                {item.isPopular && (
                                  <span className="shrink-0 flex items-center gap-0.5 text-[10px] font-bold text-primary bg-primary/10 border border-primary/25 px-1.5 py-0.5 rounded-full">
                                    <Star className="w-2.5 h-2.5" />Хит
                                  </span>
                                )}
                              </div>
                              <p className="text-zinc-500 text-xs mb-3 line-clamp-2">{item.description}</p>
                              <div className="flex items-center justify-between">
                                <span className="text-primary font-bold text-lg">{item.price.toLocaleString("ru-RU")} ₽</span>
                                {item.weight && <span className="text-zinc-600 text-xs">{item.weight}</span>}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            )}

            {/* CTA */}
            <div className="mt-8 text-center">
              <button onClick={() => setTab("map")}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-primary to-amber-500 text-black font-bold px-8 py-3.5 rounded-2xl hover:shadow-xl hover:shadow-primary/30 transition-all">
                Забронировать столик <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* ── LOOKUP TAB ── */}
        {tab === "lookup" && (
          <div className="max-w-md mx-auto">
            <div className="text-center mb-6">
              <h2 className="text-xl font-display font-bold mb-2">Найти бронирование</h2>
              <p className="text-zinc-500 text-sm">Введите номер телефона, который указали при бронировании</p>
            </div>

            <form onSubmit={handleLookup} className="space-y-3 mb-6">
              <div>
                <label className="input-label"><Phone className="w-3 h-3" />Номер телефона</label>
                <input value={lookupPhone} onChange={e => setLookupPhone(e.target.value)}
                  placeholder="+7 999 123-45-67"
                  className="input-field" required />
              </div>
              <button type="submit" disabled={lookupLoading}
                className="w-full py-3 rounded-2xl font-bold bg-gradient-to-r from-primary to-amber-500 text-black disabled:opacity-50">
                {lookupLoading ? "Поиск..." : "Найти"}
              </button>
            </form>

            {lookupResults !== null && (
              <div>
                {lookupResults.length === 0 ? (
                  <div className="text-center py-8 text-zinc-500">
                    <Phone className="w-10 h-10 mx-auto mb-3 opacity-30" />
                    <p>Бронирований не найдено</p>
                    <p className="text-sm mt-1">Проверьте номер телефона</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm text-zinc-400">Найдено {lookupResults.length} бронирований:</p>
                    {lookupResults.map(r => (
                      <div key={r.id} className="glass-panel rounded-2xl p-4 border border-white/8">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="font-semibold text-white">{r.guestName}</p>
                            <p className="text-xs text-zinc-500">{r.guestCount} гостей</p>
                          </div>
                          <span className="text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full border border-primary/20">
                            {r.tableLabel}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-sm">
                          <div className="flex items-center gap-1.5 text-zinc-300">
                            <Clock className="w-3.5 h-3.5 text-primary" />
                            {r.reservationDate} в {r.reservationTime}
                          </div>
                        </div>
                        {r.notes && <p className="mt-2 text-xs text-zinc-600 italic">"{r.notes}"</p>}
                        <div className="mt-2">
                          <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                            ✓ Подтверждено
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="mt-8 text-center">
              <button onClick={() => setTab("map")}
                className="text-primary text-sm font-semibold hover:underline">
                ← Новое бронирование
              </button>
            </div>
          </div>
        )}
      </div>

      <ReservationModal isOpen={!!selectedTable} onClose={() => setSelectedTable(null)} table={selectedTable} />
    </div>
  );
}
