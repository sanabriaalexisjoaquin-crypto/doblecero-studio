import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Clock3, Disc3, Headphones, Mic2, SlidersHorizontal } from 'lucide-react';
import { SERVICES, usd } from '@/lib/rules';

const icons = { recording: Mic2, mix: SlidersHorizontal, mix_master: Disc3, pack: Headphones } as const;

export default function Home() {
  return (
    <div>
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-14 pt-12 sm:px-8 md:min-h-[620px] md:grid-cols-[.9fr_1.1fr] md:gap-12 md:pb-20 md:pt-14">
        <div>
          <p className="eyebrow">Estudio de grabación · Buenos Aires</p>
          <h1 className="mt-6 max-w-xl font-display text-[clamp(2.5rem,5vw,4.75rem)] font-semibold leading-[1.03] tracking-[-.055em]">
            Grabación, mezcla y masterización.
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-silver sm:text-lg">
            Un espacio equipado para trabajar tu música con tiempo, atención y un sonido propio.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/reservar" className="btn-primary">Reservar una sesión <ArrowRight size={16} /></Link>
            <Link href="#servicios" className="btn-ghost">Ver servicios</Link>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 border-t border-white/10 pt-5 text-xs text-silver">
            <span className="inline-flex items-center gap-2"><Clock3 size={14} className="text-violet" /> Mar a dom · 12:00–00:00</span>
            <span>Sesiones desde 1 hora</span>
          </div>
        </div>

        <div className="hero-photo md:min-h-[490px]">
          <Image
            src="/studio-room.jpg"
            alt="Consola de mezcla y guitarras en un estudio de grabación"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 55vw"
            className="object-cover"
          />
          <div className="hero-photo-note">
            <p className="text-[10px] font-medium uppercase tracking-[.16em] text-white/75">Imagen ilustrativa · Unsplash</p>
          </div>
        </div>
      </section>

      <section className="border-y border-white/[.08] bg-white/[.015]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-white/[.08] px-5 sm:px-8 md:grid-cols-3 md:divide-x md:divide-y-0">
          {[
            ['01', 'Grabación', 'La sala y el equipamiento para registrar tus ideas.'],
            ['02', 'Mezcla', 'Un trabajo detallado para encontrar el balance de cada tema.'],
            ['03', 'Masterización', 'El acabado final para que tu música esté lista para salir.'],
          ].map(([number, title, description]) => (
            <div key={number} className="py-5 md:px-7 md:first:pl-0 md:last:pr-0">
              <span className="text-[11px] font-medium tracking-[.14em] text-violet">{number}</span>
              <h2 className="mt-2 text-sm font-semibold text-ice">{title}</h2>
              <p className="mt-1 max-w-sm text-sm leading-6 text-silver">{description}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="servicios" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-16 sm:px-8 md:py-24">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="eyebrow">Servicios</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-.04em] sm:text-4xl">Elegí cómo trabajar tu música</h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-silver">Tarifas claras por hora. Todas las sesiones duran entre 1 y 12 horas.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {SERVICES.map((service, index) => {
            const Icon = icons[service.id];
            return (
              <article key={service.id} className="glass glass-hover flex min-h-[260px] flex-col p-5 sm:p-6">
                <div className="flex items-center justify-between border-b border-white/[.08] pb-4">
                  <span className="text-[11px] tracking-[.12em] text-silver/65">0{index + 1}</span>
                  <Icon size={18} strokeWidth={1.6} className="text-violet" />
                </div>
                <h3 className="mt-5 text-sm font-semibold tracking-wide text-ice">{service.name}</h3>
                <p className="mt-3 text-2xl font-semibold tracking-[-.04em] text-ice">
                  {usd(service.price)}{' '}<span className="text-xs font-normal tracking-normal text-silver">por hora</span>
                </p>
                <p className="mt-3 text-sm leading-6 text-silver">{service.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 md:pb-24">
        <div className="grid gap-8 border-t border-white/10 pt-8 md:grid-cols-[.8fr_1.2fr] md:gap-16 md:pt-10">
          <div>
            <p className="eyebrow">Cómo reservar</p>
            <h2 className="mt-3 max-w-md font-display text-3xl font-semibold tracking-[-.04em]">Un proceso simple, desde el primer paso.</h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            {[
              ['01', 'Elegí el servicio', 'Grabación, mezcla, master o el pack completo.'],
              ['02', 'Buscá un horario', 'Consultá la disponibilidad y elegí la duración.'],
              ['03', 'Confirmá tu sesión', 'Ingresá con tu cuenta y recibí los datos de tu reserva.'],
            ].map(([number, title, description]) => (
              <div key={number} className="border-l border-violet/35 pl-4">
                <span className="text-[11px] tracking-[.12em] text-violet">{number}</span>
                <h3 className="mt-2 text-sm font-semibold text-ice">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-silver">{description}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-white/10 bg-white/[.025] p-5 sm:p-7">
          <div>
            <h2 className="font-display text-xl font-semibold">¿Tenés una sesión en mente?</h2>
            <p className="mt-1 text-sm text-silver">Revisá los horarios disponibles y encontrá el que te quede mejor.</p>
          </div>
          <Link href="/reservar" className="btn-primary">Consultar disponibilidad <ArrowRight size={16} /></Link>
        </div>
      </section>
    </div>
  );
}
