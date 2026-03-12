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

const STATUS_LABEL: Record<string, string> = {
  available: "Свободен",
  reserved:  "Забронирован",
  occupied:  "Занят",
  cleaning:  "Уборка",
  selected:  "Выбран",
};

export function FloorMap({ tables, onTableClick, readOnly = false }: FloorMapProps) {
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [qrTable, setQrTable] = useState<Table | null>(null);
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  const handleTableClick = (table: Table) => {
    if (readOnly) { if (onTableClick) onTableClick(table); return; }
    setSelectedTable(table);
  };

  return (
    <div className="w-full mx-auto">
      {/* Map container — aspect-square so image pixel-% positions match exactly */}
      <div className="relative w-full aspect-square max-w-3xl mx-auto rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-zinc-950">
        <img
          src="/restaurant-layout.jpg"
          alt="Restaurant Floor Plan"
          className="w-full h-full object-fill"
          draggable={false}
          style={{ opacity: 0.85 }}
        />

        {/* Table node buttons */}
        {tables.map(table => {
          const pos = TABLE_POSITIONS[table.tableId];
          if (!pos) return null;
          const colorClass = STATUS_COLORS[table.status] || STATUS_COLORS.available;
          const isHovered = hoveredId === table.id;
          const isBar = table.type === "bar";

          return (
            <div
              key={table.id}
              className="absolute z-20"
              style={{
                left: pos.left,
                top: pos.top,
                transform: "translate(-50%, -50%)",
              }}
            >
              {/* Tooltip */}
              {isHovered && (
                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 pointer-events-none whitespace-nowrap z-30">
                  <div className="bg-black/90 backdrop-blur border border-white/20 text-white text-xs rounded-lg px-3 py-2 shadow-2xl">
                    <div className="font-bold">{table.label}</div>
                    <div className="text-zinc-400">{STATUS_LABEL[table.status]}</div>
                    {!isBar && <div className="text-zinc-500">Мест: {table.capacity}</div>}
                  </div>
                  <div className="w-2 h-2 bg-black/90 border-r border-b border-white/20 mx-auto rotate-45 -mt-1" />
                </div>
              )}

              <button
                onClick={() => handleTableClick(table)}
                onMouseEnter={() => setHoveredId(table.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={cn(
                  "rounded-full flex items-center justify-center font-bold transition-all duration-200",
                  "border-2 border-white/30 shadow-lg",
                  "hover:scale-125 hover:border-white hover:z-40",
                  isBar
                    ? "w-7 h-7 text-[10px]"
                    : "w-9 h-9 text-xs",
                  colorClass,
                  table.status === "available"
                    ? "ring-2 ring-offset-1 ring-offset-transparent ring-emerald-400/50"
                    : ""
                )}
                style={{
                  boxShadow: isHovered
                    ? "0 0 20px 6px rgba(255,255,255,0.35), 0 4px 16px rgba(0,0,0,0.5)"
                    : "0 0 10px 2px rgba(0,0,0,0.5)",
                }}
              >
                {table.tableId}
              </button>

              {/* QR icon */}
              {!readOnly && isHovered && (
                <button
                  onClick={e => { e.stopPropagation(); setQrTable(table); }}
                  className="absolute -top-2 -right-2 bg-black/80 backdrop-blur border border-white/20 p-1 rounded-full hover:bg-primary hover:text-black text-white z-40 transition-all"
                >
                  <QrCode className="w-2.5 h-2.5" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-5 flex flex-wrap justify-center gap-5">
        {[
          { status: "available", label: "Свободен",      color: "bg-emerald-500" },
          { status: "reserved",  label: "Забронирован",  color: "bg-rose-500" },
          { status: "occupied",  label: "Занят",         color: "bg-zinc-500" },
          { status: "cleaning",  label: "Уборка",        color: "bg-blue-500" },
        ].map(({ status, label, color }) => (
          <div key={status} className="flex items-center gap-2">
            <div className={cn("w-3 h-3 rounded-full shadow", color)} />
            <span className="text-sm text-zinc-400">{label}</span>
          </div>
        ))}
      </div>

      <ReservationModal isOpen={!!selectedTable} onClose={() => setSelectedTable(null)} table={selectedTable} />
      <QrModal isOpen={!!qrTable} onClose={() => setQrTable(null)} table={qrTable} />
    </div>
  );
}
