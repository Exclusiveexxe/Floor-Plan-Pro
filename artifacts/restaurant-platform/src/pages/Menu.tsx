import React, { useState, useEffect } from "react";
import { UtensilsCrossed, Star, Search, ShoppingBag } from "lucide-react";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";

interface MenuItemData {
  id: number; name: string; description: string; price: number;
  imageUrl: string; isAvailable: boolean; isPopular: boolean;
  allergens: string; weight: string;
}
interface MenuCategory {
  id: number; name: string; description: string; emoji: string;
  items: MenuItemData[];
}

export function Menu() {
  const [, setLocation] = useLocation();
  const [menu, setMenu] = useState<MenuCategory[]>([]);
  const [activeCategory, setActiveCategory] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/menu/")
      .then(r => r.json())
      .then(data => {
        setMenu(data);
        if (data.length > 0) setActiveCategory(data[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = menu
    .map(cat => ({
      ...cat,
      items: cat.items.filter(
        item => !search || item.name.toLowerCase().includes(search.toLowerCase())
          || item.description.toLowerCase().includes(search.toLowerCase())
      ),
    }))
    .filter(cat =>
      (activeCategory === null || cat.id === activeCategory) && cat.items.length > 0
    );

  return (
    <div className="min-h-screen bg-background text-white">
      {/* Hero */}
      <div className="relative h-56 md:h-72 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-40"
          style={{ backgroundImage: `url(${import.meta.env.BASE_URL}restaurant-layout.jpg)` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background" />
        <div className="relative z-10 flex flex-col items-center justify-center h-full gap-4">
          <div className="flex items-center gap-3">
            <UtensilsCrossed className="w-8 h-8 text-primary" />
            <span className="text-3xl md:text-4xl font-display font-bold tracking-tight">
              LUXE<span className="text-primary">RESTO</span>
            </span>
          </div>
          <p className="text-zinc-400 text-lg">Наше меню</p>
          <button
            onClick={() => setLocation("/booking")}
            className="flex items-center gap-2 bg-primary text-black font-bold px-6 py-2.5 rounded-full hover:bg-amber-400 transition-all shadow-lg shadow-primary/30"
          >
            <ShoppingBag className="w-4 h-4" />
            Забронировать стол
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Search */}
        <div className="relative mb-8 max-w-md mx-auto">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
          <input
            type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Поиск блюд..."
            className="w-full bg-black/40 border border-white/10 rounded-2xl pl-12 pr-4 py-3 text-white focus:outline-none focus:border-primary transition-all"
          />
        </div>

        {/* Category pills */}
        <div className="flex gap-3 overflow-x-auto pb-3 mb-8 scrollbar-hide">
          <button
            onClick={() => setActiveCategory(null)}
            className={cn(
              "shrink-0 px-5 py-2 rounded-full text-sm font-semibold transition-all border",
              activeCategory === null
                ? "bg-primary text-black border-primary"
                : "bg-white/5 text-zinc-400 border-white/10 hover:border-primary/50 hover:text-white"
            )}
          >
            Все
          </button>
          {menu.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                "shrink-0 flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold transition-all border",
                activeCategory === cat.id
                  ? "bg-primary text-black border-primary"
                  : "bg-white/5 text-zinc-400 border-white/10 hover:border-primary/50 hover:text-white"
              )}
            >
              <span>{cat.emoji}</span>
              {cat.name}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-40">
            <div className="w-10 h-10 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          </div>
        ) : (
          <div className="space-y-12">
            {filtered.map(cat => (
              <section key={cat.id}>
                <div className="flex items-center gap-3 mb-6">
                  <span className="text-3xl">{cat.emoji}</span>
                  <div>
                    <h2 className="text-2xl font-display font-bold">{cat.name}</h2>
                    {cat.description && <p className="text-zinc-500 text-sm">{cat.description}</p>}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {cat.items.map(item => (
                    <MenuCard key={item.id} item={item} />
                  ))}
                </div>
              </section>
            ))}
            {filtered.length === 0 && (
              <div className="text-center py-20 text-zinc-500">
                <UtensilsCrossed className="w-12 h-12 mx-auto mb-4 opacity-40" />
                <p className="text-lg">Ничего не найдено</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function MenuCard({ item }: { item: MenuItemData }) {
  return (
    <div className={cn(
      "group relative rounded-2xl border border-white/10 bg-white/5 backdrop-blur overflow-hidden",
      "hover:border-primary/40 hover:bg-white/8 transition-all duration-300",
      !item.isAvailable && "opacity-50"
    )}>
      {/* Popular badge */}
      {item.isPopular && (
        <div className="absolute top-3 right-3 z-10 flex items-center gap-1 bg-primary text-black text-xs font-bold px-2.5 py-1 rounded-full shadow">
          <Star className="w-3 h-3" />
          Хит
        </div>
      )}

      {/* Image placeholder or gradient */}
      <div className="h-40 bg-gradient-to-br from-amber-900/40 to-zinc-900 flex items-center justify-center overflow-hidden">
        {item.imageUrl ? (
          <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
        ) : (
          <UtensilsCrossed className="w-10 h-10 text-zinc-600" />
        )}
      </div>

      <div className="p-5">
        <h3 className="font-bold text-white text-base mb-1 leading-snug">{item.name}</h3>
        <p className="text-zinc-400 text-sm leading-relaxed mb-4 line-clamp-2">{item.description}</p>

        <div className="flex items-center justify-between">
          <div>
            <span className="text-primary font-bold text-xl">
              {item.price.toLocaleString("ru-RU")} ₽
            </span>
            {item.weight && (
              <span className="text-zinc-600 text-xs ml-2">{item.weight}</span>
            )}
          </div>
          {!item.isAvailable && (
            <span className="text-zinc-600 text-xs bg-zinc-800 px-2.5 py-1 rounded-full">
              Нет в наличии
            </span>
          )}
        </div>

        {item.allergens && (
          <p className="mt-3 text-zinc-600 text-xs">⚠ {item.allergens}</p>
        )}
      </div>
    </div>
  );
}
