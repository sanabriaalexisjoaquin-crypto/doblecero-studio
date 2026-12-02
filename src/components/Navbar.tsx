'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, Menu, ShieldCheck, User, X } from 'lucide-react';
import { useAuth } from './AuthProvider';

export function Navbar() {
  const { user, profile, isAdmin, logout, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const links = [{ href: '/', label: 'Inicio' }, { href: '/#servicios', label: 'Servicios' }, { href: '/reservar', label: 'Reservar' }];
  const out = async () => { await logout(); setOpen(false); router.push('/'); };
  const Access = () => loading ? null : user ? (
    <>
      <Link href={isAdmin ? '/admin' : '/perfil'} onClick={() => setOpen(false)} className="btn-ghost">
        {isAdmin ? <ShieldCheck size={14} /> : <User size={14} />}{isAdmin ? 'Admin' : profile?.artistName || profile?.firstName || 'Perfil'}
      </Link>
      <button onClick={out} className="btn-ghost" aria-label="Cerrar sesión"><LogOut size={14} /><span className="hidden lg:inline">Salir</span></button>
    </>
  ) : (
    <>
      <Link href="/login" onClick={() => setOpen(false)} className="btn-ghost">Ingresar</Link>
      <Link href="/register" onClick={() => setOpen(false)} className="btn-primary">Crear cuenta</Link>
    </>
  );
  return (
    <header className="sticky top-0 z-40 border-b border-white/[.08] bg-[#111110]/90 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-3.5 sm:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-3" onClick={() => setOpen(false)}>
          <Image src="/doblecero-logo.png" alt="Doblecero Studio" width={420} height={100} priority className="h-10 w-auto max-w-[min(55vw,260px)] object-contain" />
          <span className="leading-tight">
            <span className="block font-display text-[13px] font-black tracking-[.17em] text-ice">DOBLECERO</span>
            <span className="mt-1 block text-[8px] font-semibold uppercase tracking-[.24em] text-silver/50">Estudio de grabación · BA</span>
          </span>
        </Link>
        <div className="hidden items-center gap-8 md:flex">
          {links.map((l) => <Link key={l.label} href={l.href} className="text-[11px] font-semibold uppercase tracking-[.15em] text-silver/70 transition hover:text-ice">{l.label}</Link>)}
        </div>
        <div className="hidden items-center gap-2 md:flex"><Access /></div>
        <button className="rounded-full border border-white/10 bg-white/[.035] p-2.5 text-ice transition hover:border-violet/40 md:hidden" onClick={() => setOpen(!open)} aria-label={open ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={open}>
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </nav>
      {open && (
        <div className="border-t border-white/[.08] bg-[#111110]/95 px-5 py-5 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:px-3">
            {links.map((l) => <Link key={l.label} href={l.href} onClick={() => setOpen(false)} className="text-xs font-semibold uppercase tracking-[.16em] text-silver transition hover:text-ice">{l.label}</Link>)}
            <div className="flex flex-wrap gap-2 border-t border-white/[.08] pt-4"><Access /></div>
          </div>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-white/[.08] bg-[#111110]/65">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between">
        <Link href="/" className="flex items-center gap-3">
          <Image src="/doblecero-logo.png" alt="Doblecero Studio" width={420} height={100} className="h-8 w-auto max-w-[min(55vw,260px)] object-contain" />
          <span className="font-display text-xs font-bold uppercase tracking-[.17em] text-ice">Doblecero Studio</span>
        </Link>
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-[11px] font-medium uppercase tracking-[.12em] text-silver/65">
          <Link href="/" className="transition hover:text-ice">Inicio</Link><Link href="/#servicios" className="transition hover:text-ice">Servicios</Link>
          <Link href="/reservar" className="transition hover:text-ice">Reservar</Link><Link href="/login" className="transition hover:text-ice">Ingresar</Link>
        </div>
        <p className="text-[10px] uppercase tracking-[.12em] text-silver/40">© {new Date().getFullYear()} · Estudio de sonido independiente · Buenos Aires</p>
      </div>
    </footer>
  );
}
