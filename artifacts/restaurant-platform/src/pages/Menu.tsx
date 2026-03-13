import React, { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { UtensilsCrossed, Star, Search, ChevronRight, Phone, Clock, MapPin, Menu as MenuIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface MenuItem {
  id: number; name: string; description: string; price: number;
  imageUrl: string; isAvailable: boolean; isPopular: boolean; allergens: string; weight: string;
}
interface Category { id: number; name: string; description: string; emoji: string; items: MenuItem[] }

export function Menu() {
  const [, setLocation] = useLocation();
  const [menu, setMenu] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    fetch("/api/menu/")
      .then(r => r.json())
      .then(data => { setMenu(data); if (data.length > 0) setActiveCategory(data[0].id); })
      .finally(() => setLoading(false));
  }, []);

  const shown = menu
    .map(cat => ({
      ...cat,
      items: cat.items.filter(i =>
        !search || i.name.toLowerCase().includes(search.toLowerCase()) || i.description.toLowerCase().includes(search.toLowerCase())
      ),
    }))
    .filter(cat => (activeCategory === null || cat.id === activeCategory) && cat.items.length > 0);

  return (
    <div className="min-h-screen bg-background text-white">
      {/* Hero */}
      <div className="relative h-52 md:h-72 overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center opacity-40"
             style={{ backgroundImage: "url(/restaurant-layout.jpg)" }} />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-background" />
        <div className="relative z-10 h-full flex flex-col items-center justify-center gap-4 px-4 text-center">
          <div className="flex items-center gap-3">
            <UtensilsCrossed className="w-7 h-7 text-primary" />
            <span className="text-2xl md:text-3xl font-display font-bold">LUXE<span className="text-primary">RESTO</span></span>
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-bold">Наше меню</h1>
          <div className="flex flex-wrap justify-center gap-3">
            <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur rounded-full px-3 py-1.5 text-xs text-zinc-300">
              <Clock className="w-3.5 h-3.5 text-primary" />17:00 – 23:00
            </div>
            <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur rounded-full px-3 py-1.5 text-xs text-zinc-300">
              <MapPin className="w-3.5 h-3.5 text-primary" />ул. Арбат, 24
            </div>
            <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur rounded-full px-3 py-1.5 text-xs text-zinc-300">
              <Phone className="w-3.5 h-3.5 text-primary" />+7 (495) 123-45-67
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4">
        {/* Sticky search + nav */}
        <div className="sticky top-0 z-20 bg-background/95 backdrop-blur py-4 space-y-3">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Поиск блюд и напитков..."
              className="input-field pl-11 rounded-2xl" />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <button onClick={() => setActiveCategory(null)}
              className={cn("shrink-0 px-4 py-1.5 rounded-full text-sm font-semibold border transition-all",
                activeCategory === null ? "bg-primary text-black border-primary" : "bg-white/5 text-zinc-400 border-white/10 hover:text-white")}>
              Всё меню
            </button>
            {menu.map(cat => (
              <button key={cat.id} onClick={() => setActiveCategory(cat.id)}
                className={cn("shrink-0 flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold border transition-all",
                  activeCategory === cat.id ? "bg-primary text-black border-primary" : "bg-white/5 text-zinc-400 border-white/10 hover:text-white")}>
                {cat.emoji}<span className="hidden sm:inline">{cat.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="py-6">
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="space-y-10">
              {shown.map(cat => (
                <section key={cat.id} id={`cat-${cat.id}`}>
                  <div className="flex items-center gap-3 mb-5">
                    <span className="text-3xl">{cat.emoji}</span>
                    <div>
                      <h2 className="text-2xl font-display font-bold">{cat.name}</h2>
                      {cat.description && <p className="text-zinc-500 text-sm">{cat.description}</p>}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {cat.items.map(item => (
                      <div key={item.id} className={cn(
                        "group glass-panel rounded-2xl overflow-hidden border border-white/8",
                        "hover:border-primary/35 hover:shadow-[0_8px_32px_rgba(212,175,55,0.12)] transition-all duration-300",
                        !item.isAvailable && "opacity-55"
                      )}>
                        {/* Image / emoji placeholder */}
                        <div className="h-40 relative bg-gradient-to-br from-amber-950/40 to-zinc-900 flex items-center justify-center overflow-hidden">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-5xl opacity-40">{cat.emoji}</span>
                          )}
                          {item.isPopular && (
                            <div className="absolute top-2.5 right-2.5 flex items-center gap-1 bg-primary text-black text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
                              <Star className="w-2.5 h-2.5" />Хит
                            </div>
                          )}
                          {!item.isAvailable && (
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                              <span className="text-xs font-semibold text-zinc-400 bg-black/60 px-3 py-1 rounded-full">Нет в наличии</span>
                            </div>
                          )}
                        </div>

                        <div className="p-4">
                          <h3 className="font-bold text-white text-sm mb-1 leading-snug">{item.name}</h3>
                          <p className="text-zinc-500 text-xs leading-relaxed mb-3 line-clamp-2">{item.description}</p>
                          <div className="flex items-end justify-between">
                            <div>
                              <span className="text-primary font-bold text-xl">{item.price.toLocaleString("ru-RU")} ₽</span>
                              {item.weight && <span className="text-zinc-600 text-xs ml-2">{item.weight}</span>}
                            </div>
                          </div>
                          {item.allergens && (
                            <p className="mt-2 text-[11px] text-zinc-600">⚠ {item.allergens}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ))}

              {shown.length === 0 && (
                <div className="text-center py-20 text-zinc-500">
                  <UtensilsCrossed className="w-12 h-12 mx-auto mb-4 opacity-30" />
                  <p className="text-lg">Ничего не найдено</p>
                  <button onClick={() => { setSearch(""); setActiveCategory(null); }} className="mt-3 text-primary text-sm hover:underline">
                    Сбросить фильтры
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* CTA footer */}
        <div className="text-center py-10 border-t border-white/8">
          <p className="text-zinc-500 mb-4">Хотите попробовать наши блюда?</p>
          <button onClick={() => setLocation("/booking")}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-primary to-amber-500 text-black font-bold px-8 py-3.5 rounded-2xl hover:shadow-[0_8px_32px_rgba(212,175,55,0.35)] transition-all">
            Забронировать столик <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
