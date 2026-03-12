import React, { useState } from "react";
import { useLocation } from "wouter";
import { useListTables } from "@workspace/api-client-react";
import { FloorMap } from "@/components/map/FloorMap";
import { ReservationModal } from "@/components/modals/ReservationModal";
import { UtensilsCrossed } from "lucide-react";

export function CustomerBooking() {
  const [search] = useState(window.location.search);
  const params = new URLSearchParams(search);
  const requestedTableId = params.get('table');

  const { data: tables = [], isLoading } = useListTables();
  
  // Find table from query param if any
  const preSelectedTable = tables.find(t => t.tableId === requestedTableId) || null;
  const [selectedTable, setSelectedTable] = useState(preSelectedTable);

  // Update selected if tables load after mount and we have a param
  React.useEffect(() => {
    if (requestedTableId && tables.length > 0 && !selectedTable) {
      const t = tables.find(t => t.tableId === requestedTableId);
      if (t) setSelectedTable(t);
    }
  }, [tables, requestedTableId]);

  if (isLoading) {
    return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>;
  }

  // Filter out occupied/cleaning tables from being selectable by customer
  const bookableTables = tables.map(t => {
    if (t.status === 'occupied' || t.status === 'cleaning') {
      // make it look reserved to customer so they can't click it
      return { ...t, status: 'reserved' as const }; 
    }
    return t;
  });

  const handleTableClick = (table: typeof tables[0]) => {
    if (table.status === 'available') {
      setSelectedTable(table);
    }
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex flex-col items-center pt-10 pb-20 px-4">
      {/* Background Image injected via CSS hero-bg if generated, else fallback */}
      <div 
        className="absolute inset-0 z-0 opacity-30 bg-cover bg-center"
        style={{ backgroundImage: `url(${import.meta.env.BASE_URL}images/hero-bg.png)` }}
      />
      <div className="absolute inset-0 z-0 bg-gradient-to-t from-background via-background/80 to-transparent" />

      <div className="relative z-10 w-full max-w-5xl">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-4 bg-primary/10 rounded-full mb-4 border border-primary/20 backdrop-blur-md">
            <UtensilsCrossed className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">Reserve Your Experience</h1>
          <p className="text-zinc-400 text-lg max-w-xl mx-auto">Select an available green table from our floor plan below to begin your reservation.</p>
        </div>

        <FloorMap 
          tables={bookableTables} 
          onTableClick={handleTableClick}
          readOnly={true} // Custom click handler
        />
      </div>

      <ReservationModal 
        isOpen={!!selectedTable} 
        onClose={() => setSelectedTable(null)} 
        table={selectedTable} 
      />
    </div>
  );
}
