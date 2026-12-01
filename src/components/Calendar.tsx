'use client';
import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { nowBA } from '@/lib/rules';

const DAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

interface Props {
  value?: string; onChange: (d: string) => void; isDisabled?: (d: string) => boolean;
  marks?: Record<string, number>; minMonth?: string; maxMonth?: string;
}
export function Calendar({ value, onChange, isDisabled, marks, minMonth, maxMonth }: Props) {
  const today = nowBA().date;
  const [ym, setYm] = useState((value || today).slice(0, 7));
  const [y, m] = ym.split('-').map(Number);
  const offset = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const total = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const shift = (n: number) => { const d = new Date(Date.UTC(y, m - 1 + n, 1)); setYm(d.toISOString().slice(0, 7)); };
  const canPrev = !minMonth || ym > minMonth, canNext = !maxMonth || ym < maxMonth;
  const cells = [...Array(offset).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  return (
    <div className="glass p-4">
      <div className="mb-3 flex items-center justify-between">
        <button className="btn-ghost !p-2" onClick={() => shift(-1)} disabled={!canPrev} aria-label="Mes anterior"><ChevronLeft size={16} /></button>
        <span className="font-display text-sm uppercase tracking-widest">{MONTHS[m - 1]} {y}</span>
        <button className="btn-ghost !p-2" onClick={() => shift(1)} disabled={!canNext} aria-label="Mes siguiente"><ChevronRight size={16} /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] uppercase text-silver">{DAYS.map((d) => <div key={d}>{d}</div>)}</div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((n, i) => {
          if (!n) return <div key={i} />;
          const date = `${ym}-${String(n).padStart(2, '0')}`;
          const off = isDisabled?.(date);
          const sel = value === date;
          return (
            <button key={i} disabled={off} onClick={() => onChange(date)}
              className={`relative aspect-square rounded-lg border text-sm transition ${sel ? 'border-cyan bg-violet/40 text-white shadow-[0_0_14px_rgba(103,232,249,.35)]'
                : off ? 'cursor-not-allowed border-transparent text-silver/25 line-through' : 'border-cyan/20 text-ice hover:border-cyan hover:bg-cyan/10'} ${date === today && !sel ? 'ring-1 ring-violet' : ''}`}>
              {n}
              {!!marks?.[date] && <span className="absolute bottom-0.5 right-1 text-[9px] text-cyan">{marks[date]}</span>}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-[11px] text-silver">Tachado = no disponible (lunes, fechas pasadas, fuera de rango o bloqueado).</p>
    </div>
  );
}
