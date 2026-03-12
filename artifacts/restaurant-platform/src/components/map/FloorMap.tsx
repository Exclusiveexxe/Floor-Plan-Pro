import React, { useState } from "react";
import { Table } from "@workspace/api-client-react";
import { TABLE_POSITIONS, STATUS_COLORS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { QrCode } from "lucide-react";
import { QrModal } from "../modals/QrModal";
import { ReservationModal } from "../modals/ReservationModal";

interface FloorMapProps {
  tables: Table[];
  onTableClick?: (table: Table) => void;
  readOnly?: boolean;
}

export function FloorMap({ tables, onTableClick, readOnly = false }: FloorMapProps) {
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [qrTable, setQrTable] = useState<Table | null>(null);

  const handleTableClick = (table: Table) => {
    if (readOnly) {
      if (onTableClick) onTableClick(table);
      return;
    }
    setSelectedTable(table);
  };

  return (
    <div className="w-full max-w-5xl mx-auto glass-panel rounded-3xl overflow-hidden p-4 md:p-8 shadow-2xl relative">
      <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-white/10 bg-zinc-900">
        {/* We use standard img for the restaurant layout */}
        <img 
          src="/restaurant-layout.jpg" 
          alt="Restaurant Floor Plan" 
          className="w-full h-full object-cover opacity-60"
          onError={(e) => {
            // Fallback if image not found
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
        
        {/* Overlay a grid pattern for technical feel if image fails */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

        {/* Nodes */}
        {tables.map(table => {
          const pos = TABLE_POSITIONS[table.tableId] || { left: '50%', top: '50%' };
          const colorClass = STATUS_COLORS[table.status] || STATUS_COLORS.available;
          
          return (
            <div 
              key={table.id}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 group z-10"
              style={{ left: pos.left, top: pos.top }}
            >
              <button
                onClick={() => handleTableClick(table)}
                className={cn(
                  "w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center text-white font-bold text-sm md:text-base border-2 border-white/20 transition-all duration-300",
                  "hover:scale-110 hover:border-white shadow-lg",
                  colorClass,
                  table.status === 'available' ? "animate-pulse shadow-[0_0_15px_rgba(16,185,129,0.5)]" : ""
                )}
              >
                {table.label}
              </button>
              
              {!readOnly && (
                <button 
                  onClick={(e) => { e.stopPropagation(); setQrTable(table); }}
                  className="absolute -top-3 -right-3 bg-black/80 backdrop-blur border border-white/20 p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-primary hover:text-black text-white"
                >
                  <QrCode className="w-3 h-3" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-6 flex flex-wrap justify-center gap-4">
        {Object.entries(STATUS_COLORS).map(([status, color]) => {
          if (status === 'selected') return null;
          return (
            <div key={status} className="flex items-center">
              <div className={cn("w-3 h-3 rounded-full mr-2 shadow-sm", color)} />
              <span className="text-sm text-zinc-400 capitalize">{status}</span>
            </div>
          );
        })}
      </div>

      <ReservationModal 
        isOpen={!!selectedTable} 
        onClose={() => setSelectedTable(null)} 
        table={selectedTable} 
      />
      
      <QrModal 
        isOpen={!!qrTable}
        onClose={() => setQrTable(null)}
        table={qrTable}
      />
    </div>
  );
}
