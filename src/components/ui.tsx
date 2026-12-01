'use client';
import { AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react';

export const Spinner = ({ label = 'Cargando…' }: { label?: string }) => (
  <div className="flex items-center justify-center gap-2 py-10 text-silver"><Loader2 className="animate-spin" size={18} /> {label}</div>
);
export function Alert({ kind = 'error', children }: { kind?: 'error' | 'success' | 'info'; children: React.ReactNode }) {
  const c = kind === 'error' ? 'border-red-400/40 bg-red-500/10 text-red-200' : kind === 'success' ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-200' : 'border-cyan/30 bg-cyan/5 text-cyan';
  const I = kind === 'success' ? CheckCircle2 : AlertTriangle;
  return <div className={`flex gap-2 rounded-lg border px-3 py-2 text-sm ${c}`}><I size={16} className="mt-0.5 shrink-0" /><div>{children}</div></div>;
}
export function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return <div><label className="label">{label}</label>{children}{error && <p className="mt-1 text-xs text-red-300">{error}</p>}</div>;
}
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="glass max-h-[90vh] w-full max-w-lg overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
        <h3 className="mb-4 font-display text-sm font-bold uppercase tracking-widest text-cyan">{title}</h3>{children}
      </div>
    </div>
  );
}
export function Confirm({ title, text, confirmLabel = 'Confirmar', busy, onConfirm, onClose }:
  { title: string; text: string; confirmLabel?: string; busy?: boolean; onConfirm: () => void; onClose: () => void }) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="mb-5 text-sm text-silver">{text}</p>
      <div className="flex justify-end gap-3">
        <button className="btn-ghost" onClick={onClose} disabled={busy}>Volver</button>
        <button className="btn-primary" onClick={onConfirm} disabled={busy}>{busy && <Loader2 className="animate-spin" size={14} />}{confirmLabel}</button>
      </div>
    </Modal>
  );
}
export const statusStyle: Record<string, string> = {
  confirmed: 'border-cyan/50 text-cyan', cancelled: 'border-red-400/50 text-red-300', completed: 'border-emerald-400/50 text-emerald-300',
};
