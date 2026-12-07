'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { SCENE_ART } from '@/lib/game/art';
import { BIOME_BY_ID } from '@/lib/game/content';
import { useGameHydrated, useGameStore } from '@/lib/game/store';
import { Icon, type IconName } from './Icon';
import Onboarding from './Onboarding';
import Toasts from './Toasts';

const TABS: { href: string; label: string; icon: IconName }[] = [
  { href: '/play', label: 'Island', icon: 'island' },
  { href: '/play/creatures', label: 'Creatures', icon: 'paw' },
  { href: '/play/explore', label: 'Explore', icon: 'compass' },
  { href: '/play/journal', label: 'Journal', icon: 'book' },
  { href: '/play/collection', label: 'Collection', icon: 'trophy' },
];

export default function GameShell({ children }: { children: React.ReactNode }) {
  const hydrated = useGameHydrated();
  const onboarded = useGameStore((state) => state.onboarded);
  const playerName = useGameStore((state) => state.playerName);
  const worldName = useGameStore((state) => state.worldName);
  const biome = useGameStore((state) => state.biome);
  const essence = useGameStore((state) => state.essence);
  const streakDays = useGameStore((state) => state.streakDays);
  const syncDay = useGameStore((state) => state.syncDay);
  const pathname = usePathname();
  const sky = BIOME_BY_ID[biome];

  useEffect(() => {
    if (hydrated) syncDay();
  }, [hydrated, syncDay]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  if (!hydrated) {
    return (
      <div className="ds-splash">
        <div
          className="ds-hero-art"
          style={{ backgroundImage: `url(${SCENE_ART.hero})`, opacity: 0.22 }}
          aria-hidden
        />
        <div className="relative grid place-items-center gap-3">
          <div className="ds-splash-mark" aria-hidden>
            🌙
          </div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.34em] text-white/45">
            DreamScape
          </p>
          <span className="sr-only">Loading your world</span>
        </div>
      </div>
    );
  }

  if (!onboarded) {
    return <Onboarding />;
  }

  return (
    <div className="ds-shell">
      <div className="ds-stars" aria-hidden />
      <header className="ds-hud">
        <div className="ds-hud-inner">
          <div className="ds-world-badge" style={{ background: sky.sky }} aria-hidden>
            <span>{sky.emoji}</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="ds-hud-world truncate">{worldName}</p>
            <p className="ds-hud-sub truncate">
              {playerName || 'Dreamer'} · {sky.name}
            </p>
          </div>
          <div className="ds-hud-stats">
            <span className="ds-stat-pill is-gold" title="Dream essence">
              <Icon name="droplet" size={14} strokeWidth={1.9} />
              {essence}
              <span className="sr-only">dream essence</span>
            </span>
            <span className="ds-stat-pill is-fire" title={`Return streak: ${streakDays} day(s)`}>
              <Icon name="flame" size={14} strokeWidth={1.9} />
              {streakDays}
              <span className="sr-only">day streak</span>
            </span>
          </div>
          <Link href="/play/settings" className="ds-icon-btn" aria-label="Settings">
            <Icon name="settings" size={18} />
          </Link>
        </div>
      </header>

      <main className="ds-main">{children}</main>

      <nav className="ds-tabbar-wrap" aria-label="Main">
        <div className="ds-tabbar">
          {TABS.map((tab) => {
            const active =
              tab.href === '/play' ? pathname === '/play' : pathname.startsWith(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className="ds-tab"
                data-active={active}
                aria-current={active ? 'page' : undefined}
              >
                <span className="ds-tab-icon">
                  <Icon name={tab.icon} size={19} strokeWidth={1.6} />
                </span>
                {tab.label}
              </Link>
            );
          })}
        </div>
      </nav>

      <Toasts />
    </div>
  );
}
