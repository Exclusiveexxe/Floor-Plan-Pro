import React, { useState } from "react";
import { useListTables, useListReservations, useUpdateTableStatus } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { Map, Calendar, LogOut, Brush, CheckCircle, Clock, Users, AlertCircle } from "lucide-react";
import { useAppAuth } from "@/hooks/use-app-auth";
import { useLocation } from "wouter";

const STATUS_COLOR: Record<string, string> = {
  available: "bg-emerald-500",
  reserved:  "bg-rose-500",
  occupied:  "bg-zinc-500",
  cleaning:  "bg-blue-500",
};
const STATUS_HEX: Record<string, string> = {
  available: "#10b981",
  reserved:  "#f43f5e",
  occupied:  "#71717a",
  cleaning:  "#3b82f6",
};
const STATUS_RU: Record<string, string> = {
  available: "Свободен",
  reserved:  "Забронирован",
  occupied:  "Занят",
  cleaning:  "Уборка",
};

type StaffTab = "tables" | "schedule";

export function StaffDashboard() {
  const { user, logout } = useAppAuth();
  const [, setLocation] = useLocation();
  const [tab, setTab] = useState<StaffTab>("tables");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: tables = [], isLoading } = useListTables({ query: { refetchInterval: 3000 } });
  const { data: reservations = [] } = useListReservations(undefined, { query: { refetchInterval: 5000 } });

  const queryClient = useQueryClient();
  const updateStatus = useUpdateTableStatus({
    mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/tables"] }) },
  });

  const today = format(new Date(), "yyyy-MM-dd");
  const todayRes = reservations
    .filter(r => r.reservationDate === today)
    .sort((a, b) => a.reservationTime.localeCompare(b.reservationTime));

  const upcoming = reservations
    .filter(r => r.reservationDate >= today)
    .sort((a, b) => a.reservationDate.localeCompare(b.reservationDate) || a.reservationTime.localeCompare(b.reservationTime))
    .slice(0, 30);

  const filteredTables = tables.filter(t => statusFilter === "all" || t.status === statusFilter);

  return (
    <div className="min-h-screen bg-background flex flex-col pb-20">
      {/* Top bar */}
      <header className="glass-panel sticky top-0 z-50 px-4 py-3 flex items-center justify-between border-b border-white/10">
        <div>
          <h1 className="font-display font-bold text-base text-white">Панель персонала</h1>
          <p className="text-xs text-primary">{user?.name} · {user?.role}</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Quick stats */}
          <div className="hidden sm:flex items-center gap-3 mr-2">
            <div className="text-center">
              <p className="text-lg font-bold text-emerald-400">{tables.filter(t=>t.status==="available").length}</p>
              <p className="text-[10px] text-zinc-600">Своб.</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-rose-400">{tables.filter(t=>t.status==="reserved").length}</p>
              <p className="text-[10px] text-zinc-600">Брон.</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-zinc-400">{tables.filter(t=>t.status==="occupied").length}</p>
              <p className="text-[10px] text-zinc-600">Занят.</p>
            </div>
          </div>
          <button onClick={() => logout()}
            className="p-2 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 p-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-40">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {/* ── TABLES TAB ── */}
            {tab === "tables" && (
              <div className="space-y-4">
                {/* Filter pills */}
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                  {[
                    { key: "all",       label: "Все столы", count: tables.length },
                    { key: "available", label: "Свободны",  count: tables.filter(t=>t.status==="available").length },
                    { key: "reserved",  label: "Брон.",     count: tables.filter(t=>t.status==="reserved").length },
                    { key: "occupied",  label: "Заняты",    count: tables.filter(t=>t.status==="occupied").length },
                    { key: "cleaning",  label: "Уборка",    count: tables.filter(t=>t.status==="cleaning").length },
                  ].map(f => (
                    <button key={f.key} onClick={() => setStatusFilter(f.key)}
                      className={cn("shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all",
                        statusFilter === f.key ? "bg-primary text-black border-primary" : "bg-white/5 text-zinc-400 border-white/10 hover:text-white")}>
                      {f.label}
                      <span className={cn("w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold",
                        statusFilter === f.key ? "bg-black/20 text-black" : "bg-white/10 text-zinc-400")}>{f.count}</span>
                    </button>
                  ))}
                </div>

                {/* Today's reservations summary */}
                {todayRes.length > 0 && (
                  <div className="glass-panel rounded-2xl p-4 border border-amber-500/20 bg-amber-500/5">
                    <h3 className="text-xs font-semibold text-amber-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Бронирования сегодня ({todayRes.length})
                    </h3>
                    <div className="space-y-2">
                      {todayRes.map(r => (
                        <div key={r.id} className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <span className="text-primary font-bold text-xs w-6">{r.tableLabel}</span>
                            <span className="text-white">{r.guestName}</span>
                            <span className="text-zinc-500 text-xs">{r.guestCount} чел.</span>
                          </div>
                          <span className="text-zinc-400 font-mono text-xs">{r.reservationTime}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Table grid */}
                <div className="grid grid-cols-2 gap-3">
                  {filteredTables.map(table => (
                    <div key={table.id} className="glass-panel rounded-2xl p-4 border border-white/5 relative overflow-hidden">
                      {/* Status glow */}
                      <div className="absolute top-0 right-0 w-16 h-16 rounded-full blur-2xl opacity-20"
                           style={{ background: STATUS_HEX[table.status] }} />

                      <div className="flex items-start justify-between mb-3">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-sm shadow-lg"
                             style={{ background: STATUS_HEX[table.status] }}>
                          {table.tableId}
                        </div>
                        <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border",
                          table.status === "available" ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10" :
                          table.status === "reserved"  ? "text-rose-400 border-rose-500/30 bg-rose-500/10" :
                          table.status === "occupied"  ? "text-zinc-400 border-zinc-500/30 bg-zinc-500/10" :
                          "text-blue-400 border-blue-500/30 bg-blue-500/10")}>
                          {STATUS_RU[table.status]}
                        </span>
                      </div>

                      <p className="text-sm font-semibold text-white mb-0.5">{table.label}</p>
                      <p className="text-xs text-zinc-500 mb-3">до {table.capacity} гостей</p>

                      {/* Action buttons */}
                      <div className="flex flex-wrap gap-1.5">
                        {table.status !== "available" && (
                          <button onClick={() => updateStatus.mutate({ id: table.id, data: { status: "available" } })}
                            className="flex-1 min-w-0 py-1.5 text-[11px] font-semibold rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 hover:bg-emerald-500/30 transition-all flex items-center justify-center gap-1">
                            <CheckCircle className="w-3 h-3" />Своб.
                          </button>
                        )}
                        {table.status !== "occupied" && (
                          <button onClick={() => updateStatus.mutate({ id: table.id, data: { status: "occupied" } })}
                            className="flex-1 min-w-0 py-1.5 text-[11px] font-semibold rounded-lg bg-zinc-500/15 text-zinc-400 border border-zinc-500/25 hover:bg-zinc-500/30 transition-all flex items-center justify-center gap-1">
                            <Users className="w-3 h-3" />Занят
                          </button>
                        )}
                        {table.status !== "cleaning" && (
                          <button onClick={() => updateStatus.mutate({ id: table.id, data: { status: "cleaning" } })}
                            className="flex-1 min-w-0 py-1.5 text-[11px] font-semibold rounded-lg bg-blue-500/15 text-blue-400 border border-blue-500/25 hover:bg-blue-500/30 transition-all flex items-center justify-center gap-1">
                            <Brush className="w-3 h-3" />Уборка
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── SCHEDULE TAB ── */}
            {tab === "schedule" && (
              <div className="space-y-3">
                <h2 className="font-semibold text-white">Расписание бронирований</h2>
                {upcoming.length === 0 ? (
                  <div className="text-center py-12 text-zinc-500">
                    <Calendar className="w-10 h-10 mx-auto mb-3 opacity-30" />
                    <p>Нет предстоящих бронирований</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {upcoming.map(r => {
                      const isToday = r.reservationDate === today;
                      return (
                        <div key={r.id} className={cn(
                          "glass-panel rounded-2xl p-4 border transition-all",
                          isToday ? "border-primary/30 bg-primary/5" : "border-white/5"
                        )}>
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">{r.tableLabel}</span>
                                {isToday && <span className="text-xs text-amber-400 font-semibold">Сегодня</span>}
                              </div>
                              <p className="font-semibold text-white text-sm">{r.guestName}</p>
                              <p className="text-xs text-zinc-500">{r.guestCount} гостей · {r.phone}</p>
                              {r.notes && <p className="text-xs text-zinc-600 mt-1 italic">"{r.notes}"</p>}
                            </div>
                            <div className="text-right shrink-0">
                              <div className="flex items-center gap-1 text-white font-mono text-sm font-bold">
                                <Clock className="w-3.5 h-3.5 text-primary" />
                                {r.reservationTime}
                              </div>
                              <p className="text-xs text-zinc-500 mt-0.5">
                                {format(new Date(r.reservationDate), "d MMM", { locale: ru })}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 glass border-t border-white/10 px-6 py-2 flex justify-around items-center z-40">
        <button onClick={() => setTab("tables")}
          className={cn("flex flex-col items-center gap-1 px-5 py-1 rounded-xl transition-all",
            tab === "tables" ? "text-primary" : "text-zinc-600 hover:text-zinc-400")}>
          <Map className="w-5 h-5" />
          <span className="text-[10px] font-semibold">Столы</span>
        </button>
        <button onClick={() => setTab("schedule")}
          className={cn("flex flex-col items-center gap-1 px-5 py-1 rounded-xl transition-all",
            tab === "schedule" ? "text-primary" : "text-zinc-600 hover:text-zinc-400")}>
          <Calendar className="w-5 h-5" />
          <span className="text-[10px] font-semibold">Расписание</span>
        </button>
      </nav>
    </div>
  );
}
