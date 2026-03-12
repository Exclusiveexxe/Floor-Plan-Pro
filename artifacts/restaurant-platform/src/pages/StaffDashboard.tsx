import React from "react";
import { StaffLayout } from "@/components/layout/StaffLayout";
import { useListTables, useUpdateTableStatus, TableStatus } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { STATUS_COLORS } from "@/lib/constants";
import { Check, X, Brush } from "lucide-react";

export function StaffDashboard() {
  const { data: tables = [], isLoading } = useListTables({
    query: { refetchInterval: 3000 }
  });

  const queryClient = useQueryClient();
  const updateStatus = useUpdateTableStatus({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/tables"] })
    }
  });

  const handleStatusChange = (id: number, status: TableStatus) => {
    updateStatus.mutate({ id, data: { status } });
  };

  if (isLoading) return <div className="p-8 text-center text-zinc-500">Loading tables...</div>;

  return (
    <StaffLayout>
      <div className="grid grid-cols-2 gap-4">
        {tables.map(table => (
          <div key={table.id} className="glass-panel rounded-2xl p-4 flex flex-col items-center text-center shadow-lg relative overflow-hidden">
            <div className={cn("absolute inset-0 opacity-10", STATUS_COLORS[table.status])} />
            
            <div className={cn("w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg mb-3 shadow-lg", STATUS_COLORS[table.status])}>
              {table.label}
            </div>
            
            <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-4">
              {table.status}
            </div>

            <div className="flex gap-2 w-full mt-auto relative z-10">
              {table.status !== 'available' && (
                <button 
                  onClick={() => handleStatusChange(table.id, 'available')}
                  className="flex-1 py-2 bg-emerald-500/20 hover:bg-emerald-500/40 text-emerald-400 rounded-xl flex items-center justify-center border border-emerald-500/30 transition-colors"
                >
                  <Check className="w-4 h-4" />
                </button>
              )}
              {table.status !== 'occupied' && (
                <button 
                  onClick={() => handleStatusChange(table.id, 'occupied')}
                  className="flex-1 py-2 bg-zinc-500/20 hover:bg-zinc-500/40 text-zinc-300 rounded-xl flex items-center justify-center border border-zinc-500/30 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              {table.status !== 'cleaning' && (
                <button 
                  onClick={() => handleStatusChange(table.id, 'cleaning')}
                  className="flex-1 py-2 bg-blue-500/20 hover:bg-blue-500/40 text-blue-400 rounded-xl flex items-center justify-center border border-blue-500/30 transition-colors"
                >
                  <Brush className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </StaffLayout>
  );
}
