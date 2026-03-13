import React, { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { FloorMap } from "@/components/map/FloorMap";
import { ThreeDMap } from "@/components/map/ThreeDMap";
import {
  useListTables, useListReservations, useGetAnalyticsSummary,
  useGetPeakHours, useGetPopularTables, useUpdateTableStatus, useDeleteReservation,
} from "@workspace/api-client-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { Trash2, Edit, CalendarDays, Users, CheckCircle, Clock, BookOpen, Star, Search } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

type Tab = "map" | "3d" | "reservations" | "analytics" | "staff" | "menu";

const STAT_STATUS_COLOR: Record<string,string> = {
  available: "#10b981", reserved: "#f43f5e", occupied: "#71717a", cleaning: "#3b82f6",
};

export function AdminDashboard({ tab = "map" }: { tab?: Tab }) {
  const { data: tables = [], isLoading: loadingTables } = useListTables({ query: { refetchInterval: 3000 } });
  const { data: reservations = [], isLoading: loadingRes } = useListReservations(undefined, { query: { refetchInterval: 5000 } });
  const { data: stats } = useGetAnalyticsSummary();
  const { data: peakHours = [] } = useGetPeakHours();
  const { data: popularTables = [] } = useGetPopularTables();
  const [menu, setMenu] = useState<any[]>([]);
  const [menuSearch, setMenuSearch] = useState("");
  const [staffFilter, setStaffFilter] = useState<string>("all");

  const queryClient = useQueryClient();
  const updateStatus = useUpdateTableStatus({ mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/tables"] }) } });
  const deleteRes = useDeleteReservation({ mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/reservations"] }) } });

  useEffect(() => {
    if (tab === "menu") {
      fetch("/api/menu/").then(r => r.json()).then(setMenu).catch(() => {});
    }
  }, [tab]);

  const today = format(new Date(), "yyyy-MM-dd");
  const todayRes = reservations.filter(r => r.reservationDate === today);
  const tableMap = Object.fromEntries(tables.map(t => [t.id, t]));

  if (loadingTables || loadingRes) {
    return (
      <AdminLayout>
        <div className="h-full flex items-center justify-center min-h-[60vh]">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-400">

        {/* Stats strip (shown on all tabs except full-screen 3D) */}
        {tab !== "3d" && stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: "Бронирования",  value: stats.activeReservations,           color: "text-blue-400",    bg: "bg-blue-500/10" },
              { label: "Занятых столов",value: stats.occupiedTables,               color: "text-amber-400",   bg: "bg-amber-500/10" },
              { label: "Свободных",     value: stats.freeTables,                   color: "text-emerald-400", bg: "bg-emerald-500/10" },
              { label: "Гостей/стол",   value: stats.averageGuestCount?.toFixed(1),color: "text-purple-400",  bg: "bg-purple-500/10" },
            ].map((s, i) => (
              <div key={i} className={cn("glass-panel p-4 rounded-2xl border border-white/5", s.bg)}>
                <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">{s.label}</p>
                <p className={cn("text-3xl font-display font-bold", s.color)}>{s.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* ═══ MAP ═══ */}
        {tab === "map" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-display font-bold text-white">Карта зала · Live</h2>
              <div className="flex items-center gap-2 text-xs text-zinc-500">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Обновляется в реальном времени
              </div>
            </div>
            <FloorMap tables={tables} />
          </div>
        )}

        {/* ═══ 3D ═══ */}
        {tab === "3d" && (
          <div>
            <h2 className="text-xl font-display font-bold text-white mb-4">3D Вид зала</h2>
            <ThreeDMap tables={tables} />
          </div>
        )}

        {/* ═══ RESERVATIONS ═══ */}
        {tab === "reservations" && (
          <div className="space-y-5">
            {/* Today summary */}
            <div className="glass-panel rounded-2xl p-5 border border-white/5">
              <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-primary" />
                Сегодня · {format(new Date(), "d MMMM yyyy", { locale: ru })}
              </h3>
              {todayRes.length === 0 ? (
                <p className="text-zinc-500 text-sm">Нет бронирований на сегодня</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {todayRes.map(r => (
                    <div key={r.id} className="bg-white/5 rounded-xl p-3 border border-white/8">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-semibold text-white text-sm">{r.guestName}</p>
                          <p className="text-xs text-zinc-500">{r.guestCount} гостей · {r.reservationTime}</p>
                        </div>
                        <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">{r.tableLabel}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Full table */}
            <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
              <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <h3 className="font-semibold text-white">Все бронирования ({reservations.length})</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[640px]">
                  <thead>
                    <tr className="border-b border-white/8 text-[10px] uppercase tracking-wider text-zinc-500 bg-black/20">
                      {["Гость","Контакт","Стол","Дата / Время","Статус",""].map(h=>(
                        <th key={h} className="p-3 font-semibold">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {reservations.map(res => (
                      <tr key={res.id} className="hover:bg-white/4 transition-colors">
                        <td className="p-3">
                          <p className="font-medium text-white text-sm">{res.guestName}</p>
                          <p className="text-xs text-zinc-500">{res.guestCount} чел.</p>
                        </td>
                        <td className="p-3">
                          <p className="text-sm text-zinc-300">{res.phone}</p>
                          <p className="text-xs text-zinc-600">{res.email}</p>
                        </td>
                        <td className="p-3">
                          <span className="text-sm font-bold text-primary">{res.tableLabel}</span>
                        </td>
                        <td className="p-3">
                          <p className="text-sm text-white">{format(new Date(res.reservationDate), "d MMM yyyy", { locale: ru })}</p>
                          <p className="text-xs text-zinc-400">{res.reservationTime}</p>
                        </td>
                        <td className="p-3">
                          <span className={cn(
                            "px-2.5 py-0.5 rounded-full text-xs font-semibold border",
                            res.status === "confirmed"
                              ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                              : "bg-zinc-500/15 text-zinc-400 border-zinc-500/30"
                          )}>{res.status === "confirmed" ? "Подтверждено" : res.status}</span>
                        </td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => { if (confirm("Удалить бронирование?")) deleteRes.mutate({ id: res.id }); }}
                            className="p-1.5 text-rose-400 hover:bg-rose-500/20 rounded-lg transition-colors">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {reservations.length === 0 && (
                      <tr><td colSpan={6} className="p-8 text-center text-zinc-500">Нет бронирований</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ═══ ANALYTICS ═══ */}
        {tab === "analytics" && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="glass-panel p-5 rounded-2xl border border-white/5">
                <h3 className="font-semibold text-white mb-4 flex items-center gap-2"><Clock className="w-4 h-4 text-primary" />Пиковые часы</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={peakHours} margin={{top:5,right:5,left:-10,bottom:5}}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#ffffff0f" vertical={false} />
                      <XAxis dataKey="hour" stroke="#ffffff40" tickFormatter={t=>`${t}:00`} tick={{fontSize:11}} />
                      <YAxis stroke="#ffffff40" allowDecimals={false} tick={{fontSize:11}} />
                      <Tooltip cursor={{fill:'#ffffff08'}} contentStyle={{background:'#09090b',border:'1px solid rgba(255,255,255,0.1)',borderRadius:12,fontSize:12}} />
                      <Bar dataKey="reservationCount" fill="#d4af37" radius={[4,4,0,0]} name="Бронирований" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="glass-panel p-5 rounded-2xl border border-white/5">
                <h3 className="font-semibold text-white mb-4 flex items-center gap-2"><Star className="w-4 h-4 text-primary" />Популярные столы</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={popularTables} layout="vertical" margin={{top:5,right:20,left:10,bottom:5}}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#ffffff0f" horizontal={false} />
                      <XAxis type="number" stroke="#ffffff40" allowDecimals={false} tick={{fontSize:11}} />
                      <YAxis dataKey="label" type="category" stroke="#ffffff40" width={35} tick={{fontSize:11}} />
                      <Tooltip cursor={{fill:'#ffffff08'}} contentStyle={{background:'#09090b',border:'1px solid rgba(255,255,255,0.1)',borderRadius:12,fontSize:12}} />
                      <Bar dataKey="reservationCount" fill="#3b82f6" radius={[0,4,4,0]} name="Бронирований" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Table status overview */}
            <div className="glass-panel p-5 rounded-2xl border border-white/5">
              <h3 className="font-semibold text-white mb-4">Статус столов</h3>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {tables.map(t => (
                  <div key={t.id} className="bg-white/5 rounded-xl p-3 text-center">
                    <div className="w-8 h-8 rounded-full mx-auto mb-2 flex items-center justify-center text-xs font-bold text-white"
                         style={{background:STAT_STATUS_COLOR[t.status]}}>
                      {t.tableId}
                    </div>
                    <p className="text-xs text-zinc-500 capitalize">{t.status}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ═══ MENU ═══ */}
        {tab === "menu" && (
          <div className="space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <h2 className="text-xl font-display font-bold text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" />Управление меню
              </h2>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input value={menuSearch} onChange={e=>setMenuSearch(e.target.value)}
                  placeholder="Поиск блюд..."
                  className="bg-black/40 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-white text-sm focus:outline-none focus:border-primary w-64" />
              </div>
            </div>

            {menu.length === 0 ? (
              <div className="text-center py-16 text-zinc-500">
                <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p>Загрузка меню...</p>
              </div>
            ) : (
              <div className="space-y-6">
                {menu.map(cat => {
                  const filtered = cat.items.filter((i: any) =>
                    !menuSearch || i.name.toLowerCase().includes(menuSearch.toLowerCase())
                  );
                  if (filtered.length === 0) return null;
                  return (
                    <div key={cat.id} className="glass-panel rounded-2xl overflow-hidden border border-white/5">
                      <div className="px-5 py-3 border-b border-white/8 bg-white/3 flex items-center gap-2">
                        <span className="text-xl">{cat.emoji}</span>
                        <h3 className="font-semibold text-white">{cat.name}</h3>
                        <span className="text-xs text-zinc-600 ml-auto">{filtered.length} позиций</span>
                      </div>
                      <div className="divide-y divide-white/5">
                        {filtered.map((item: any) => (
                          <div key={item.id} className={cn("flex items-center gap-4 p-4 hover:bg-white/3 transition-colors", !item.isAvailable && "opacity-50")}>
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-900/40 to-zinc-900 flex items-center justify-center shrink-0 text-lg">
                              {cat.emoji}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="text-sm font-semibold text-white truncate">{item.name}</p>
                                {item.isPopular && <span className="text-[10px] bg-primary/20 text-primary border border-primary/30 px-1.5 py-0.5 rounded-full shrink-0">Хит</span>}
                              </div>
                              <p className="text-xs text-zinc-500 truncate">{item.description}</p>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="text-primary font-bold text-sm">{item.price.toLocaleString("ru-RU")} ₽</p>
                              {item.weight && <p className="text-xs text-zinc-600">{item.weight}</p>}
                            </div>
                            <div className={cn("w-2 h-2 rounded-full shrink-0", item.isAvailable ? "bg-emerald-500" : "bg-zinc-600")} />
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ═══ STAFF ═══ */}
        {tab === "staff" && (
          <div className="space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <h2 className="text-xl font-display font-bold text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />Управление столами
              </h2>
              <div className="flex gap-2">
                {["all","available","reserved","occupied","cleaning"].map(s => (
                  <button key={s} onClick={() => setStaffFilter(s)}
                    className={cn("px-3 py-1.5 rounded-full text-xs font-semibold border transition-all",
                      staffFilter === s ? "bg-primary text-black border-primary" : "bg-white/5 text-zinc-400 border-white/10 hover:text-white")}>
                    {s === "all" ? "Все" : s === "available" ? "Свободен" : s === "reserved" ? "Брон." : s === "occupied" ? "Занят" : "Уборка"}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {tables.filter(t => staffFilter === "all" || t.status === staffFilter).map(t => (
                <div key={t.id} className="glass-panel rounded-2xl p-4 text-center border border-white/5 hover:border-white/15 transition-all">
                  <div className="w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center font-bold text-white shadow-lg text-sm"
                       style={{background: STAT_STATUS_COLOR[t.status]}}>
                    {t.tableId}
                  </div>
                  <p className="text-xs text-zinc-300 font-medium mb-1">{t.label}</p>
                  <p className="text-[10px] text-zinc-600 mb-3 capitalize">{
                    t.status === "available" ? "Свободен" : t.status === "reserved" ? "Забронирован" : t.status === "occupied" ? "Занят" : "Уборка"
                  }</p>
                  <div className="flex gap-1.5 flex-wrap justify-center">
                    {(["available","occupied","cleaning"] as const).filter(s => s !== t.status).map(s => (
                      <button key={s} onClick={() => updateStatus.mutate({ id: t.id, data: { status: s } })}
                        className={cn("px-2 py-1 rounded-lg text-[10px] font-semibold border transition-all",
                          s === "available" ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/25 hover:bg-emerald-500/30" :
                          s === "occupied"  ? "bg-zinc-500/15 text-zinc-400 border-zinc-500/25 hover:bg-zinc-500/30" :
                          "bg-blue-500/15 text-blue-400 border-blue-500/25 hover:bg-blue-500/30")}>
                        {s === "available" ? "✓ Свободен" : s === "occupied" ? "✗ Занят" : "🧹 Уборка"}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </AdminLayout>
  );
}
