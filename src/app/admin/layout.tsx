'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Car,
  Calendar,
  ClipboardList,
  Users,
  ArrowLeft,
  Euro,
  LogOut,
  KeyRound,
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
    {
      name: 'Tableau de Bord',
      href: '/admin',
      icon: <LayoutDashboard className="w-5 h-5" />,
      exact: true,
    },
    {
      name: 'Tarifs 3 Saisons',
      href: '/admin/pricing',
      icon: <Euro className="w-5 h-5" />,
      badge: 'Basse/Moy/Haute',
    },
    {
      name: 'Gestion de la Flotte',
      href: '/admin/fleet',
      icon: <Car className="w-5 h-5" />,
      badge: 'Auto & Bateaux',
    },
    {
      name: 'Calendrier des Disponibilités',
      href: '/admin/calendar',
      icon: <Calendar className="w-5 h-5" />,
    },
    {
      name: 'Réservations Actives',
      href: '/admin/active',
      icon: <KeyRound className="w-5 h-5" />,
    },
    {
      name: 'Gestion des Réservations',
      href: '/admin/bookings',
      icon: <ClipboardList className="w-5 h-5" />,
    },
    {
      name: 'Répertoire Clients',
      href: '/admin/customers',
      icon: <Users className="w-5 h-5" />,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row text-slate-900 font-sans">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-dark-900 text-white flex flex-col justify-between shrink-0 border-r border-slate-800">
        <div>
          {/* Admin Header / Logo */}
          <div className="p-6 border-b border-white/10">
            <Link href="/admin" className="flex items-center gap-2">
              <span className="text-xl font-black tracking-tight text-white">
                COSTA<span className="text-prime-500">PRIME</span>CARS
              </span>
            </Link>
            <div className="mt-1 flex items-center justify-between text-xs text-slate-400">
              <span className="bg-prime-500/20 text-prime-400 font-bold px-2 py-0.5 rounded">
                Back-Office Gérant
              </span>
              <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Live
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5">
            {navLinks.map((item) => {
              const isActive = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between px-3.5 py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all ${
                    isActive
                      ? 'bg-prime-500 text-dark-900 shadow-md font-black'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {item.icon}
                    <span>{item.name}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded font-black uppercase ${
                        isActive
                          ? 'bg-dark-900 text-prime-400'
                          : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Back Link */}
        <div className="p-4 border-t border-white/10">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white p-2 rounded-lg hover:bg-white/5 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voir le site public</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white p-2 rounded-lg hover:bg-white/5 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Se déconnecter</span>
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
