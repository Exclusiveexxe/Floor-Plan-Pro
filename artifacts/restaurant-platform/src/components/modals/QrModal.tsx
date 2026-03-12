import React from "react";
import { QRCodeSVG } from "qrcode.react";
import { X, Download, Copy } from "lucide-react";
import { Table } from "@workspace/api-client-react";

interface QrModalProps {
  table: Table | null;
  isOpen: boolean;
  onClose: () => void;
}

export function QrModal({ table, isOpen, onClose }: QrModalProps) {
  if (!isOpen || !table) return null;

  // Assuming the app runs on window.location.origin
  const bookingUrl = `${window.location.origin}/booking?table=${table.tableId}`;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="glass w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300 flex flex-col items-center p-8 text-center relative">
        <button onClick={onClose} className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full transition-colors">
          <X className="w-5 h-5 text-zinc-400" />
        </button>

        <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center mb-4">
          <span className="text-2xl font-display font-bold text-primary">{table.label}</span>
        </div>
        
        <h2 className="text-2xl font-display font-bold text-white mb-2">Table QR Code</h2>
        <p className="text-sm text-zinc-400 mb-8">Guests can scan this code to access the self-booking page directly for this table.</p>

        <div className="bg-white p-4 rounded-2xl shadow-xl mb-8">
          <QRCodeSVG 
            value={bookingUrl}
            size={200}
            level="H"
            includeMargin={true}
          />
        </div>

        <div className="flex gap-3 w-full">
          <button 
            onClick={() => navigator.clipboard.writeText(bookingUrl)}
            className="flex-1 py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-white font-medium flex items-center justify-center transition-colors border border-white/10"
          >
            <Copy className="w-4 h-4 mr-2" /> Copy Link
          </button>
        </div>
      </div>
    </div>
  );
}
