'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Car,
  CalendarDays,
  ClipboardList,
  Users,
  ArrowLeft,
  Euro,
  LogOut,
  KeyRound,
  PlusCircle,
} from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // La page de connexion s'affiche sans la navigation du back-office
  if (pathname === '/admin/login') return <>{children}</>;

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    window.location.assign('/admin/login');
  };

  const navLinks = [
    { name: 'Tableau de Bord', hint: 'Vue d’ensemble', href: '/admin', Icon: LayoutDashboard, exact: true },
    { name: 'Tarifs 3 Saisons', hint: 'Basse • Moyenne • Haute', href: '/admin/pricing', Icon: Euro },
    { name: 'Gestion de la Flotte', hint: 'Autos & bateaux', href: '/admin/fleet', Icon: Car },
    { name: 'Calendrier', hint: 'Disponibilités', href: '/admin/calendar', Icon: CalendarDays },
    { name: 'Réservations Actives', hint: 'En cours et à venir', href: '/admin/active', Icon: KeyRound },
    { name: 'Réservations', hint: 'Tous les dossiers', href: '/admin/bookings', Icon: ClipboardList },
    { name: 'Répertoire Clients', hint: 'Fiches et contacts', href: '/admin/customers', Icon: Users },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row text-slate-900 font-sans">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-72 md:max-h-screen md:overflow-y-auto bg-gradient-to-b from-dark-700 via-dark-900 to-dark-900 text-white flex flex-col justify-between shrink-0">
        <div>
          {/* Admin Header / Logo */}
          <div className="px-5 pt-6 pb-5 border-b border-white/10">
            <Link href="/admin" className="flex items-center gap-2">
              <span className="text-xl font-black tracking-tight text-white">
                COSTA<span className="text-prime-500">PRIME</span>CARS
              </span>
            </Link>
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="bg-gradient-to-r from-prime-500 to-prime-600 text-white font-bold px-3 py-1 rounded-full">
                Back-Office Gérant
              </span>
              <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Live
              </span>
            </div>
          </div>

          <div className="px-3 pt-3">
            <Link
              href="/admin/new"
              aria-current={pathname === '/admin/new' ? 'page' : undefined}
              className={`flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-black transition-all ${
                pathname === '/admin/new'
                  ? 'bg-gradient-to-r from-prime-400 to-prime-600 text-white shadow-lg shadow-prime-600/30'
                  : 'bg-white text-dark-900 hover:bg-prime-50 hover:scale-[1.02]'
              }`}
            >
              <PlusCircle className="w-5 h-5" /> Faire une réservation
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 grid grid-cols-2 md:grid-cols-1 gap-1.5">
            {navLinks.map(({ name, hint, href, Icon, exact }) => {
              const isActive = exact ? pathname === href : pathname.startsWith(href);

              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group flex items-center gap-3 p-2 rounded-2xl transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-prime-400 to-prime-600 text-white shadow-lg shadow-prime-600/30'
                      : 'text-slate-300 hover:text-white hover:bg-white/5 md:hover:translate-x-1'
                  }`}
                >
                  <span
                    className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 ${
                      isActive ? 'bg-white/25 text-white' : 'bg-gradient-to-br from-white/10 to-white/5 text-prime-400'
                    }`}
                  >
                    <Icon className="w-[22px] h-[22px]" strokeWidth={1.8} />
                  </span>
                  <span className="min-w-0 leading-tight">
                    <span className="block text-[13px] md:text-sm font-bold">{name}</span>
                    <span className={`hidden md:block mt-0.5 text-[11px] font-medium ${isActive ? 'text-white/85' : 'text-slate-500'}`}>
                      {hint}
                    </span>
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Back Link */}
        <div className="p-3 border-t border-white/10 grid grid-cols-2 gap-2">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 text-xs font-bold text-slate-300 hover:text-white py-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Site public</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 text-xs font-bold text-slate-300 hover:text-white py-2.5 rounded-xl bg-white/5 hover:bg-rose-500/80 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Main Admin Content */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto max-h-screen">
        {children}
      </main>
    </div>
  );
}
