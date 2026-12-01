import Link from 'next/link';
import { ArrowDownRight, ArrowUpRight, Disc3, Headphones, Mic2, SlidersHorizontal } from 'lucide-react';
import { SERVICES } from '@/lib/rules';

const icons = { recording: Mic2, mix: SlidersHorizontal, mix_master: Disc3, pack: Headphones } as const;
const bars = [24, 42, 30, 66, 48, 82, 58, 34, 72, 92, 45, 28, 62, 84, 38, 54, 76, 33, 60, 44, 88, 51, 30, 69, 40, 78, 57, 35, 91, 48, 64, 27];

export default function Home() {
  return (
    <div>
      <section className="mx-auto grid max-w-7xl items-center gap-8 px-5 pb-16 pt-12 sm:px-8 md:min-h-[620px] md:grid-cols-[1.05fr_.95fr] md:gap-4 md:pb-24 md:pt-16">
        <div className="relative z-10">
          <p className="eyebrow">Estudio independiente · Buenos Aires</p>
          <h1 className="mt-7 max-w-3xl font-display text-[clamp(2.2rem,4.5vw,4.5rem)] font-black uppercase leading-[.94] tracking-[-.075em]">
            <span className="block">Tu sonido.</span>
            <span className="mt-2 block pearl-text">Otro universo.</span>
          </h1>
          <p className="mt-7 max-w-lg text-base leading-7 text-silver sm:text-lg">
            Grabación, mezcla y masterización para ideas que no quieren sonar como todo lo demás.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/reservar" className="btn-primary">Reservá tu sesión <ArrowUpRight size={16} /></Link>
            <Link href="#servicios" className="btn-ghost">Explorar servicios</Link>
          </div>
          <div className="mt-12 flex items-center gap-4 border-t border-white/10 pt-5 text-[10px] font-semibold uppercase tracking-[.16em] text-silver/60">
            <span>01 — Grabación</span><span className="h-px w-8 bg-violet/40" /><span>02 — Mezcla</span><span className="h-px w-8 bg-violet/40" /><span>03 — Master</span>
          </div>
        </div>

        <div className="hero-art" aria-hidden="true">
          <div className="hero-orbit" />
          <div className="hero-disc"><div className="hero-disc-core">00</div></div>
          <div className="hero-caption">
            <div className="flex items-center justify-between gap-5">
              <span className="font-display text-[9px] font-bold uppercase tracking-[.16em] text-silver/70">En sesión</span>
              <span className="text-[9px] text-violet">● EN VIVO</span>
            </div>
            <p className="mt-1 font-display text-xs font-bold uppercase tracking-wider text-ice">Frecuencia propia</p>
            <div className="spectrum mt-2">{bars.slice(0, 24).map((height, i) => <span key={i} style={{ height: `${height}%` }} />)}</div>
          </div>
          <span className="absolute left-[8%] top-[20%] font-display text-[9px] uppercase tracking-[.2em] text-silver/45">00° / 00°</span>
          <span className="absolute right-[8%] top-[18%] font-display text-[9px] uppercase tracking-[.2em] text-violet/70">DC — ESTUDIO</span>
        </div>
      </section>

      <section className="border-y border-white/[.08] bg-white/[.018]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px px-5 sm:px-8 md:grid-cols-4">
          {[
            ['01', 'Grabación', 'Tu espacio. Tu toma.'],
            ['02', 'Mezcla', 'Cada elemento en su lugar.'],
            ['03', 'Master', 'El último detalle importa.'],
            ['04', 'Sin vueltas', 'Reservas simples y claras.'],
          ].map(([n, title, caption]) => (
            <div key={n} className="border-r border-white/[.06] px-4 py-5 last:border-0 sm:px-6">
              <span className="font-display text-[10px] tracking-[.18em] text-violet/80">{n} / 04</span>
              <p className="mt-2 font-display text-sm font-bold uppercase tracking-wider text-ice">{title}</p>
              <p className="mt-1 text-xs text-silver/60">{caption}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="servicios" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8 md:py-28">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Elegí tu frecuencia</p>
            <h2 className="mt-4 font-display text-3xl font-bold uppercase tracking-[-.04em] sm:text-5xl">Servicios <span className="text-silver/35">/ 01—04</span></h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-silver">Precios transparentes y sesiones pensadas para que te concentres en hacer música.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {SERVICES.map((service, index) => {
            const Icon = icons[service.id];
            return (
              <article key={service.id} className="glass glass-hover group flex min-h-[300px] flex-col p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <span className="font-display text-[10px] tracking-[.18em] text-silver/45">0{index + 1} / SERVICIO</span>
                  <Icon size={18} strokeWidth={1.5} className="text-violet transition group-hover:text-cyan" />
                </div>
                <h3 className="mt-10 font-display text-sm font-bold uppercase tracking-[.13em] text-ice">{service.name}</h3>
                <p className="mt-3 font-display text-3xl font-bold tracking-[-.05em] text-ice">
                  <span className="pearl-text">{Number.isInteger(service.price) ? service.price : service.price.toFixed(2)}</span><span className="ml-2 text-[10px] font-medium uppercase tracking-[.12em] text-silver/65">{service.unitLabel}</span>
                </p>
                <p className="mt-4 text-sm leading-6 text-silver">{service.description}</p>
                <p className="mt-auto border-t border-white/[.08] pt-4 text-[11px] leading-5 text-silver/55">{service.conditions}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 md:pb-28">
        <div className="glass relative grid overflow-hidden p-6 sm:p-9 md:grid-cols-[1fr_auto] md:items-end md:p-12">
          <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-violet/10 blur-3xl" />
          <div className="relative">
            <p className="eyebrow">El espacio</p>
            <h2 className="mt-4 max-w-2xl font-display text-3xl font-bold uppercase leading-tight tracking-[-.04em] sm:text-5xl">Un lugar para que tus ideas <span className="pearl-text">tomen forma.</span></h2>
            <p className="mt-5 max-w-xl text-sm leading-7 text-silver">Un estudio dedicado a la grabación y producción musical. Vení con una idea; salí con algo que suene a vos.</p>
          </div>
          <div className="relative mt-8 border-t border-white/10 pt-5 md:ml-12 md:mt-0 md:min-w-48 md:border-l md:border-t-0 md:pl-8 md:pt-0">
            <p className="font-display text-[10px] font-bold uppercase tracking-[.16em] text-silver/55">Horario de estudio</p>
            <p className="mt-2 font-display text-lg font-bold text-ice">MAR — DOM</p>
            <p className="text-sm text-silver">12:00 — 00:00</p>
            <p className="mt-1 text-xs text-silver/45">Lunes cerrado</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-t border-white/10 pt-8 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Tu siguiente paso</p>
            <h2 className="mt-4 font-display text-3xl font-bold uppercase tracking-[-.04em] sm:text-4xl">Dale play a esa idea.</h2>
          </div>
          <Link href="/reservar" className="btn-primary w-fit">Ver horarios disponibles <ArrowDownRight size={16} /></Link>
        </div>
      </section>
    </div>
  );
}
