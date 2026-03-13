import React, { useState } from "react";
import { Table } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";
import { QrCode } from "lucide-react";
import { QrModal } from "../modals/QrModal";
import { ReservationModal } from "../modals/ReservationModal";
import { useTableDetection, DetectedPositions } from "@/hooks/use-table-detection";

// ─── Fallback positions (used until canvas detection finishes) ───────────────
// These are calibrated to the 1003×1003 source image.
const FALLBACK: DetectedPositions = {
  "1B": { left: "38.7%", top: "34.3%" },
  "2B": { left: "43.3%", top: "32.2%" },
  "3B": { left: "47.1%", top: "31.1%" },
  "4B": { left: "52.0%", top: "29.9%" },
  "1t": { left: "38.7%", top: "44.0%" },
  "2t": { left: "48.9%", top: "42.1%" },
  "3t": { left: "28.3%", top: "51.9%" },
  "4t": { left: "45.2%", top: "48.7%" },
  "5t": { left: "63.3%", top: "38.7%" },
  "6t": { left: "62.6%", top: "50.6%" },
};

const STATUS_COLORS: Record<string, string> = {
  available: "bg-emerald-500",
  reserved:  "bg-rose-500",
  occupied:  "bg-zinc-500",
  cleaning:  "bg-blue-500",
  selected:  "bg-amber-400",
};

const STATUS_LABEL: Record<string, string> = {
  available: "Свободен",
  reserved:  "Забронирован",
  occupied:  "Занят",
  cleaning:  "Уборка",
  selected:  "Выбран",
};

// ─── Single table button ─────────────────────────────────────────────────────
interface TableButtonProps {
  table: Table;
  pos: { left: string; top: string };
  isBar: boolean;
  onClick: () => void;
  onQr: () => void;
  readOnly: boolean;
}

function TableButton({ table, pos, isBar, onClick, onQr, readOnly }: TableButtonProps) {
  const [hovered, setHovered] = useState(false);
  const color = STATUS_COLORS[table.status] ?? STATUS_COLORS.available;

  return (
    <div
      className="absolute z-20"
      style={{ left: pos.left, top: pos.top, transform: "translate(-50%, -50%)" }}
    >
      {/* Tooltip */}
      {hovered && (
        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 pointer-events-none z-30">
          <div className="bg-black/95 border border-white/20 text-white text-xs rounded-xl px-3 py-2 shadow-2xl whitespace-nowrap">
            <div className="font-bold text-sm">{table.label}</div>
            <div className="text-zinc-400 mt-0.5">{STATUS_LABEL[table.status]}</div>
            {!isBar && <div className="text-zinc-500 text-[11px]">Мест: {table.capacity}</div>}
          </div>
          <div className="w-2 h-2 bg-black/95 border-r border-b border-white/20 rotate-45 mx-auto -mt-1" />
        </div>
      )}

      {/* Main button */}
      <button
        onClick={onClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={cn(
          "rounded-full flex items-center justify-center font-bold text-white",
          "border-2 border-white/40 transition-all duration-200 select-none",
          "hover:scale-125 hover:border-white hover:shadow-[0_0_22px_6px_rgba(255,255,255,0.35)]",
          isBar ? "w-8 h-8 text-[11px]" : "w-10 h-10 text-xs",
          color,
          table.status === "available" ? "shadow-[0_0_14px_4px_rgba(16,185,129,0.55)]" : "shadow-[0_0_8px_2px_rgba(0,0,0,0.5)]"
        )}
      >
        {table.tableId}
      </button>

      {/* QR button — appears on hover */}
      {!readOnly && hovered && (
        <button
          onClick={e => { e.stopPropagation(); onQr(); }}
          className="absolute -top-2 -right-2 bg-black/85 border border-white/25 p-1 rounded-full hover:bg-primary hover:text-black text-white z-40 transition-all"
        >
          <QrCode className="w-2.5 h-2.5" />
        </button>
      )}
    </div>
  );
}

// ─── Floor map ───────────────────────────────────────────────────────────────
interface FloorMapProps {
  tables: Table[];
  onTableClick?: (table: Table) => void;
  readOnly?: boolean;
}

export function FloorMap({ tables, onTableClick, readOnly = false }: FloorMapProps) {
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [qrTable, setQrTable] = useState<Table | null>(null);

  // Auto-detect red circle centroids from the actual image
  const { positions: detected, ready } = useTableDetection("/restaurant-layout.jpg");

  // Use detected positions when available, otherwise fall back to calibrated values
  const pos = (id: string) =>
    (ready && detected[id]) ? detected[id] : FALLBACK[id];

  const handleClick = (table: Table) => {
    if (readOnly) { onTableClick?.(table); return; }
    setSelectedTable(table);
  };

  // Build a lookup map
  const tableMap = Object.fromEntries(tables.map(t => [t.tableId, t]));

  return (
    <div className="w-full mx-auto">
      {/* ── Map container — aspect-square matches the source image 1:1 ── */}
      <div className="relative w-full aspect-square max-w-3xl mx-auto rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-zinc-950">

        {/* Restaurant layout photo */}
        <img
          src="/restaurant-layout.jpg"
          alt="Restaurant Floor Plan"
          className="w-full h-full"
          style={{ display: "block", objectFit: "fill" }}
          draggable={false}
        />

        {/* Detection-in-progress shimmer */}
        {!ready && (
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center pointer-events-none">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════
            Each table/bar button is individually rendered below.
            The position comes from canvas pixel detection (red blob
            centroid) and falls back to calibrated percentage values.
        ════════════════════════════════════════════════════════════════ */}

        {/* ── Bar Seat 1B ── */}
        {tableMap["1B"] && (
          <TableButton
            table={tableMap["1B"]}
            pos={pos("1B")}
            isBar={true}
            readOnly={readOnly}
            onClick={() => handleClick(tableMap["1B"])}
            onQr={() => setQrTable(tableMap["1B"])}
          />
        )}

        {/* ── Bar Seat 2B ── */}
        {tableMap["2B"] && (
          <TableButton
            table={tableMap["2B"]}
            pos={pos("2B")}
            isBar={true}
            readOnly={readOnly}
            onClick={() => handleClick(tableMap["2B"])}
            onQr={() => setQrTable(tableMap["2B"])}
          />
        )}

        {/* ── Bar Seat 3B ── */}
        {tableMap["3B"] && (
          <TableButton
            table={tableMap["3B"]}
            pos={pos("3B")}
            isBar={true}
            readOnly={readOnly}
            onClick={() => handleClick(tableMap["3B"])}
            onQr={() => setQrTable(tableMap["3B"])}
          />
        )}

        {/* ── Bar Seat 4B ── */}
        {tableMap["4B"] && (
          <TableButton
            table={tableMap["4B"]}
            pos={pos("4B")}
            isBar={true}
            readOnly={readOnly}
            onClick={() => handleClick(tableMap["4B"])}
            onQr={() => setQrTable(tableMap["4B"])}
          />
        )}

        {/* ── Table 1t ── */}
        {tableMap["1t"] && (
          <TableButton
            table={tableMap["1t"]}
            pos={pos("1t")}
            isBar={false}
            readOnly={readOnly}
            onClick={() => handleClick(tableMap["1t"])}
            onQr={() => setQrTable(tableMap["1t"])}
          />
        )}

        {/* ── Table 2t ── */}
        {tableMap["2t"] && (
          <TableButton
            table={tableMap["2t"]}
            pos={pos("2t")}
            isBar={false}
            readOnly={readOnly}
            onClick={() => handleClick(tableMap["2t"])}
            onQr={() => setQrTable(tableMap["2t"])}
          />
        )}

        {/* ── Table 3t ── */}
        {tableMap["3t"] && (
          <TableButton
            table={tableMap["3t"]}
            pos={pos("3t")}
            isBar={false}
            readOnly={readOnly}
            onClick={() => handleClick(tableMap["3t"])}
            onQr={() => setQrTable(tableMap["3t"])}
          />
        )}

        {/* ── Table 4t ── */}
        {tableMap["4t"] && (
          <TableButton
            table={tableMap["4t"]}
            pos={pos("4t")}
            isBar={false}
            readOnly={readOnly}
            onClick={() => handleClick(tableMap["4t"])}
            onQr={() => setQrTable(tableMap["4t"])}
          />
        )}

        {/* ── Table 5t ── */}
        {tableMap["5t"] && (
          <TableButton
            table={tableMap["5t"]}
            pos={pos("5t")}
            isBar={false}
            readOnly={readOnly}
            onClick={() => handleClick(tableMap["5t"])}
            onQr={() => setQrTable(tableMap["5t"])}
          />
        )}

        {/* ── Table 6t ── */}
        {tableMap["6t"] && (
          <TableButton
            table={tableMap["6t"]}
            pos={pos("6t")}
            isBar={false}
            readOnly={readOnly}
            onClick={() => handleClick(tableMap["6t"])}
            onQr={() => setQrTable(tableMap["6t"])}
          />
        )}

      </div>

      {/* ── Legend ── */}
      <div className="mt-5 flex flex-wrap justify-center gap-5">
        {[
          { label: "Свободен",     color: "bg-emerald-500" },
          { label: "Забронирован", color: "bg-rose-500" },
          { label: "Занят",        color: "bg-zinc-500" },
          { label: "Уборка",       color: "bg-blue-500" },
        ].map(({ label, color }) => (
          <div key={label} className="flex items-center gap-2">
            <div className={cn("w-3 h-3 rounded-full shadow", color)} />
            <span className="text-sm text-zinc-400">{label}</span>
          </div>
        ))}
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
