import React, { useState, useEffect } from "react";
import { X, Clock, Users, User, Phone, Mail, FileText, CalendarDays, CheckCircle2 } from "lucide-react";
import { useCreateReservation, Table } from "@workspace/api-client-react";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

interface ReservationModalProps {
  table: Table | null;
  isOpen: boolean;
  onClose: () => void;
}

const TIME_SLOTS = [
  "17:00","17:30","18:00","18:30","19:00","19:30",
  "20:00","20:30","21:00","21:30","22:00","22:30",
];

const STATUS_LABEL: Record<string, string> = {
  available: "Свободен",
  reserved:  "Забронирован",
  occupied:  "Занят",
  cleaning:  "Уборка",
};
const STATUS_COLOR: Record<string, string> = {
  available: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
  reserved:  "text-rose-400 bg-rose-500/10 border-rose-500/30",
  occupied:  "text-zinc-400 bg-zinc-500/10 border-zinc-500/30",
  cleaning:  "text-blue-400 bg-blue-500/10 border-blue-500/30",
};

export function ReservationModal({ table, isOpen, onClose }: ReservationModalProps) {
  const queryClient = useQueryClient();
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    guestName: "",
    phone: "",
    email: "",
    guestCount: 2,
    reservationDate: format(new Date(), "yyyy-MM-dd"),
    reservationTime: "19:00",
    notes: "",
  });

  const createMutation = useCreateReservation({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/reservations"] });
        queryClient.invalidateQueries({ queryKey: ["/api/tables"] });
        setSuccess(true);
      },
    },
  });

  useEffect(() => {
    if (isOpen && table) {
      setSuccess(false);
      setFormData(f => ({ ...f, guestCount: Math.min(2, table.capacity) }));
    }
  }, [isOpen, table]);

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setFormData(f => ({ ...f, [key]: e.target.value }));

  if (!isOpen || !table) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ data: { tableId: table.id, ...formData } });
  };

  const handleClose = () => { setSuccess(false); onClose(); };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-sm"
         onClick={e => { if (e.target === e.currentTarget) handleClose(); }}>
      <div className="glass w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl animate-in slide-in-from-bottom sm:zoom-in-95 duration-300">

        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-white/10 flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-xl font-display font-bold text-white">
                {success ? "Бронирование подтверждено" : `Стол ${table.label}`}
              </h2>
            </div>
            {!success && (
              <div className="flex items-center gap-3">
                <span className={cn("text-xs font-semibold px-2.5 py-0.5 rounded-full border", STATUS_COLOR[table.status] ?? STATUS_COLOR.available)}>
                  {STATUS_LABEL[table.status] ?? table.status}
                </span>
                <span className="text-xs text-zinc-500">
                  До {table.capacity} {table.capacity === 1 ? "гостя" : table.capacity < 5 ? "гостей" : "гостей"}
                </span>
              </div>
            )}
          </div>
          <button onClick={handleClose} className="p-2 hover:bg-white/10 rounded-full transition-colors mt-0.5">
            <X className="w-5 h-5 text-zinc-400" />
          </button>
        </div>

        {success ? (
          /* ── Success state ── */
          <div className="p-8 text-center">
            <div className="w-20 h-20 bg-emerald-500/15 rounded-full flex items-center justify-center mx-auto mb-5 border border-emerald-500/30">
              <CheckCircle2 className="w-10 h-10 text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Готово!</h3>
            <p className="text-zinc-400 mb-2">Ваш стол <span className="text-white font-semibold">{table.label}</span> забронирован на</p>
            <p className="text-primary font-bold text-lg mb-1">{formData.reservationDate} в {formData.reservationTime}</p>
            <p className="text-zinc-500 text-sm mb-8">Подтверждение отправлено на {formData.phone || formData.email || "ваш контакт"}</p>
            <button onClick={handleClose}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-primary to-amber-500 text-black font-bold">
              Отлично!
            </button>
          </div>
        ) : (
          /* ── Booking form ── */
          <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
            {/* Name + guests */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="input-label"><User className="w-3 h-3" /> Имя гостя</label>
                <input required type="text" value={formData.guestName} onChange={set("guestName")}
                  className="input-field" placeholder="Иван Иванов" />
              </div>
              <div>
                <label className="input-label"><Users className="w-3 h-3" /> Кол-во гостей</label>
                <input required type="number" min="1" max={table.capacity}
                  value={formData.guestCount}
                  onChange={e => setFormData(f => ({ ...f, guestCount: parseInt(e.target.value) || 1 }))}
                  className="input-field" />
              </div>
            </div>

            {/* Phone + Email */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="input-label"><Phone className="w-3 h-3" /> Телефон</label>
                <input required type="tel" value={formData.phone} onChange={set("phone")}
                  className="input-field" placeholder="+7 999 123-45-67" />
              </div>
              <div>
                <label className="input-label"><Mail className="w-3 h-3" /> Email</label>
                <input type="email" value={formData.email} onChange={set("email")}
                  className="input-field" placeholder="mail@example.com" />
              </div>
            </div>

            {/* Date */}
            <div>
              <label className="input-label"><CalendarDays className="w-3 h-3" /> Дата визита</label>
              <input required type="date" value={formData.reservationDate} onChange={set("reservationDate")}
                min={format(new Date(), "yyyy-MM-dd")}
                className="input-field [color-scheme:dark]" />
            </div>

            {/* Time slots */}
            <div>
              <label className="input-label"><Clock className="w-3 h-3" /> Время</label>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 mt-1.5">
                {TIME_SLOTS.map(t => (
                  <button key={t} type="button"
                    onClick={() => setFormData(f => ({ ...f, reservationTime: t }))}
                    className={cn(
                      "py-2 rounded-xl text-xs font-semibold border transition-all",
                      formData.reservationTime === t
                        ? "bg-primary text-black border-primary shadow-[0_0_12px_rgba(212,175,55,0.4)]"
                        : "bg-white/5 text-zinc-400 border-white/10 hover:border-primary/50 hover:text-white"
                    )}
                  >{t}</button>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="input-label"><FileText className="w-3 h-3" /> Особые пожелания</label>
              <textarea rows={2} value={formData.notes} onChange={set("notes")}
                className="input-field resize-none"
                placeholder="Аллергии, дни рождения, особые пожелания..." />
            </div>

            {/* Error */}
            {createMutation.isError && (
              <p className="text-rose-400 text-sm text-center bg-rose-500/10 border border-rose-500/20 rounded-xl py-2">
                Ошибка. Попробуйте снова.
              </p>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-1 pb-2">
              <button type="button" onClick={handleClose}
                className="flex-1 py-3 rounded-xl text-sm font-semibold text-zinc-400 hover:text-white border border-white/10 hover:bg-white/5 transition-all">
                Отмена
              </button>
              <button type="submit" disabled={createMutation.isPending}
                className="flex-2 flex-[2] py-3 rounded-xl text-sm font-bold bg-gradient-to-r from-primary to-amber-500 text-black shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50">
                {createMutation.isPending ? "Подтверждаем..." : "Забронировать"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
