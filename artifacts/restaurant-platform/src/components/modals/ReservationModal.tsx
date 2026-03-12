import React, { useState, useEffect } from "react";
import { X, Clock, Users, User, Phone, Mail, FileText } from "lucide-react";
import { useCreateReservation, useUpdateReservation, Table } from "@workspace/api-client-react";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";

interface ReservationModalProps {
  table: Table | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ReservationModal({ table, isOpen, onClose }: ReservationModalProps) {
  const queryClient = useQueryClient();
  const createMutation = useCreateReservation({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/reservations"] });
        queryClient.invalidateQueries({ queryKey: ["/api/tables"] });
        onClose();
      }
    }
  });

  const [formData, setFormData] = useState({
    guestName: "",
    phone: "",
    email: "",
    guestCount: 2,
    reservationDate: format(new Date(), "yyyy-MM-dd"),
    reservationTime: "19:00",
    notes: ""
  });

  useEffect(() => {
    if (isOpen && table) {
      // Reset form on open
      setFormData(prev => ({
        ...prev,
        guestCount: Math.min(2, table.capacity)
      }));
    }
  }, [isOpen, table]);

  if (!isOpen || !table) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      data: {
        tableId: table.id,
        ...formData,
      }
    });
  };

  const timeSlots = [
    "17:00", "17:30", "18:00", "18:30", "19:00", "19:30", 
    "20:00", "20:30", "21:00", "21:30", "22:00"
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="glass w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
        <div className="px-6 py-4 border-b border-white/10 flex justify-between items-center bg-white/5">
          <div>
            <h2 className="text-xl font-display font-bold text-white">Book Table {table.label}</h2>
            <p className="text-sm text-zinc-400">Capacity: {table.capacity} guests</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X className="w-5 h-5 text-zinc-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center">
                <User className="w-3.5 h-3.5 mr-1.5" /> Guest Name
              </label>
              <input 
                required
                type="text" 
                value={formData.guestName}
                onChange={e => setFormData({...formData, guestName: e.target.value})}
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                placeholder="John Doe"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center">
                <Users className="w-3.5 h-3.5 mr-1.5" /> Guests
              </label>
              <input 
                required
                type="number" 
                min="1"
                max={table.capacity}
                value={formData.guestCount}
                onChange={e => setFormData({...formData, guestCount: parseInt(e.target.value)})}
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center">
                <Phone className="w-3.5 h-3.5 mr-1.5" /> Phone
              </label>
              <input 
                required
                type="tel" 
                value={formData.phone}
                onChange={e => setFormData({...formData, phone: e.target.value})}
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                placeholder="+1 234 567 8900"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center">
                <Mail className="w-3.5 h-3.5 mr-1.5" /> Email
              </label>
              <input 
                type="email" 
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                placeholder="john@example.com"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center">
                <Calendar className="w-3.5 h-3.5 mr-1.5" /> Date
              </label>
              <input 
                required
                type="date" 
                value={formData.reservationDate}
                onChange={e => setFormData({...formData, reservationDate: e.target.value})}
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all [color-scheme:dark]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center">
                <Clock className="w-3.5 h-3.5 mr-1.5" /> Time
              </label>
              <select 
                required
                value={formData.reservationTime}
                onChange={e => setFormData({...formData, reservationTime: e.target.value})}
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all appearance-none"
              >
                {timeSlots.map(time => (
                  <option key={time} value={time}>{time}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center">
              <FileText className="w-3.5 h-3.5 mr-1.5" /> Special Requests
            </label>
            <textarea 
              rows={2}
              value={formData.notes}
              onChange={e => setFormData({...formData, notes: e.target.value})}
              className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all resize-none"
              placeholder="Allergies, anniversaries, etc..."
            />
          </div>

          <div className="pt-4 flex justify-end space-x-3">
            <button 
              type="button" 
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold text-zinc-300 hover:text-white hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={createMutation.isPending}
              className="px-6 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-primary to-amber-500 text-black shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50"
            >
              {createMutation.isPending ? "Confirming..." : "Confirm Reservation"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Simple dummy icon for Calendar inside the modal since it wasn't imported top level
function Calendar(props: any) {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round" {...props}><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
}
