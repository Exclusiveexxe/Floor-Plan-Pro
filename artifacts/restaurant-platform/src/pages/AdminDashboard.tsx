import React, { useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { FloorMap } from "@/components/map/FloorMap";
import { ThreeDMap } from "@/components/map/ThreeDMap";
import { 
  useListTables, 
  useListReservations, 
  useGetAnalyticsSummary, 
  useGetPeakHours, 
  useGetPopularTables,
  useUpdateTableStatus,
  useDeleteReservation,
  TableStatus
} from "@workspace/api-client-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { format } from "date-fns";
import { Trash2, Edit, CheckCircle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export function AdminDashboard({ tab = "map" }: { tab?: "map" | "3d" | "reservations" | "analytics" | "staff" | "menu" }) {
  const { data: tables = [], isLoading: loadingTables } = useListTables({
    query: { refetchInterval: 3000 } // Poll for real-time
  });
  
  const { data: reservations = [], isLoading: loadingRes } = useListReservations(undefined, {
    query: { refetchInterval: 3000 }
  });

  const { data: stats } = useGetAnalyticsSummary();
  const { data: peakHours = [] } = useGetPeakHours();
  const { data: popularTables = [] } = useGetPopularTables();

  const queryClient = useQueryClient();
  const updateStatus = useUpdateTableStatus({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/tables"] })
    }
  });

  const deleteRes = useDeleteReservation({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/reservations"] })
    }
  });

  if (loadingTables || loadingRes) {
    return (
      <AdminLayout>
        <div className="h-full flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        
        {/* Header Stats - Show on all tabs except 3D for immersion */}
        {tab !== "3d" && stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { label: "Active Reservations", value: stats.activeReservations, color: "text-blue-400" },
              { label: "Occupied Tables", value: stats.occupiedTables, color: "text-amber-400" },
              { label: "Free Tables", value: stats.freeTables, color: "text-emerald-400" },
              { label: "Avg. Guests/Table", value: stats.averageGuestCount.toFixed(1), color: "text-purple-400" },
            ].map((stat, i) => (
              <div key={i} className="glass-panel p-5 rounded-2xl">
                <div className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-1">{stat.label}</div>
                <div className={`text-3xl font-display font-bold ${stat.color}`}>{stat.value}</div>
              </div>
            ))}
          </div>
        )}

        {/* Tab Content */}
        {tab === "map" && (
          <div className="pt-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-display font-bold text-white">Live Floor Map</h2>
            </div>
            <FloorMap tables={tables} />
          </div>
        )}

        {tab === "3d" && (
          <div className="pt-2">
            <ThreeDMap tables={tables} />
          </div>
        )}

        {tab === "reservations" && (
          <div className="glass-panel rounded-3xl overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
              <h2 className="text-xl font-display font-bold text-white">All Reservations</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-zinc-500 bg-black/20">
                    <th className="p-4 font-semibold">Guest</th>
                    <th className="p-4 font-semibold">Contact</th>
                    <th className="p-4 font-semibold">Table</th>
                    <th className="p-4 font-semibold">Date & Time</th>
                    <th className="p-4 font-semibold">Status</th>
                    <th className="p-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {reservations.map(res => (
                    <tr key={res.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-4">
                        <div className="font-medium text-white">{res.guestName}</div>
                        <div className="text-xs text-zinc-500">{res.guestCount} guests</div>
                      </td>
                      <td className="p-4">
                        <div className="text-sm text-zinc-300">{res.phone}</div>
                        <div className="text-xs text-zinc-500">{res.email}</div>
                      </td>
                      <td className="p-4 text-sm font-bold text-primary">{res.tableLabel}</td>
                      <td className="p-4">
                        <div className="text-sm text-white">{format(new Date(res.reservationDate), 'MMM d, yyyy')}</div>
                        <div className="text-xs text-zinc-400">{res.reservationTime}</div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold
                          ${res.status === 'confirmed' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 
                            res.status === 'pending' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 
                            'bg-zinc-500/20 text-zinc-400 border border-zinc-500/30'}`}
                        >
                          {res.status}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button className="p-2 text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => {
                            if(confirm("Delete reservation?")) deleteRes.mutate({ id: res.id });
                          }}
                          className="p-2 text-rose-400 hover:text-white bg-rose-500/10 hover:bg-rose-500/30 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {reservations.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-zinc-500">No reservations found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "analytics" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-panel p-6 rounded-3xl shadow-xl">
              <h3 className="text-lg font-display font-bold text-white mb-6">Peak Hours</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={peakHours}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff15" vertical={false} />
                    <XAxis dataKey="hour" stroke="#ffffff50" tickFormatter={t => `${t}:00`} />
                    <YAxis stroke="#ffffff50" allowDecimals={false} />
                    <Tooltip 
                      cursor={{fill: '#ffffff0a'}}
                      contentStyle={{ backgroundColor: '#09090b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} 
                    />
                    <Bar dataKey="reservationCount" fill="#d4af37" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel p-6 rounded-3xl shadow-xl">
              <h3 className="text-lg font-display font-bold text-white mb-6">Popular Tables</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={popularTables} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff15" horizontal={false} />
                    <XAxis type="number" stroke="#ffffff50" allowDecimals={false} />
                    <YAxis dataKey="label" type="category" stroke="#ffffff50" width={40} />
                    <Tooltip 
                      cursor={{fill: '#ffffff0a'}}
                      contentStyle={{ backgroundColor: '#09090b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} 
                    />
                    <Bar dataKey="reservationCount" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

      </div>
    </AdminLayout>
  );
}
