'use client';

import { useState } from 'react';
import { InstallCard } from '@/components/pwa/InstallButton';
import { Panel, SectionHeader } from '@/components/game/ui';
import { BIOMES } from '@/lib/game/content';
import { playSound } from '@/lib/game/sound';
import { useGameStore } from '@/lib/game/store';

export default function SettingsPage() {
  const playerName = useGameStore((state) => state.playerName);
  const worldName = useGameStore((state) => state.worldName);
  const biome = useGameStore((state) => state.biome);
  const soundOn = useGameStore((state) => state.soundOn);
  const renamePlayer = useGameStore((state) => state.renamePlayer);
  const renameWorld = useGameStore((state) => state.renameWorld);
  const setBiome = useGameStore((state) => state.setBiome);
  const toggleSound = useGameStore((state) => state.toggleSound);
  const resetGame = useGameStore((state) => state.resetGame);

  const [nameDraft, setNameDraft] = useState(playerName);
  const [worldDraft, setWorldDraft] = useState(worldName);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="space-y-4">
      <div>
        <p className="ds-eyebrow">Your app</p>
        <h1 className="ds-title mt-1">Settings</h1>
        <p className="ds-subtitle mt-1">
          Small adjustments. Nothing here can be broken permanently.
        </p>
      </div>

      <InstallCard />

      <Panel>
        <SectionHeader emoji="🧑‍🚀" title="Dreamer" subtitle="The name other visitors see." />
        <label className="ds-eyebrow mb-1.5 block" htmlFor="settings-player">
          Dreamer name
        </label>
        <input
          id="settings-player"
          className="ds-field"
          value={nameDraft}
          maxLength={24}
          onChange={(event) => setNameDraft(event.target.value)}
          onBlur={() => renamePlayer(nameDraft)}
        />

        <label className="ds-eyebrow mb-1.5 mt-3 block" htmlFor="settings-world">
          Island name
        </label>
        <input
          id="settings-world"
          className="ds-field"
          value={worldDraft}
          maxLength={32}
          onChange={(event) => setWorldDraft(event.target.value)}
          onBlur={() => renameWorld(worldDraft)}
        />
      </Panel>

      <Panel>
        <SectionHeader
          emoji="🎨"
          title="Sky"
          subtitle="Changing the sky repaints the ground. Everything you placed stays where it is."
        />
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {BIOMES.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className="ds-panel ds-panel-tight flex items-center gap-2.5 p-2.5 text-left"
              style={{ borderColor: biome === entry.id ? 'rgba(255,217,102,0.7)' : undefined }}
              onClick={() => {
                if (entry.id === biome) return;
                setBiome(entry.id);
                playSound('place', soundOn);
              }}
              aria-pressed={biome === entry.id}
            >
              <span
                className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-lg"
                style={{ background: entry.sky }}
                aria-hidden
              >
                {entry.emoji}
              </span>
              <span className="min-w-0">
                <span className="block text-[11.5px] font-extrabold text-white">{entry.name}</span>
                <span className="block truncate text-[10px] text-white/45">
                  {biome === entry.id ? 'Current sky' : 'Change sky'}
                </span>
              </span>
            </button>
          ))}
        </div>
      </Panel>

      <Panel className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[13px] font-extrabold text-white">Gentle sounds</p>
          <p className="ds-subtitle">Soft chimes when you place, care and discover.</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={soundOn}
          onClick={() => {
            toggleSound();
            playSound('tap', true);
          }}
          className="relative h-8 w-14 shrink-0 rounded-full transition"
          style={{
            background: soundOn
              ? 'linear-gradient(135deg,#8e7cff,#7fe7ff)'
              : 'rgba(255,255,255,0.14)',
          }}
        >
          <span
            className="absolute top-1 h-6 w-6 rounded-full bg-white transition-all"
            style={{ left: soundOn ? 30 : 4 }}
          />
          <span className="sr-only">{soundOn ? 'Sounds on' : 'Sounds off'}</span>
        </button>
      </Panel>

      <Panel>
        <SectionHeader
          emoji="📴"
          title="Offline & saving"
          subtitle="Your world lives in this browser, so it opens without internet."
        />
        <p className="ds-subtitle">
          DreamScape saves automatically after every action. Install it on each device you use —
          worlds are stored per device, and clearing browser data clears the save.
        </p>
      </Panel>

      <Panel>
        <p className="text-[13px] font-extrabold text-white">Start over</p>
        <p className="ds-subtitle mt-1">
          This erases your island, creatures, memories and collection on this device.
        </p>
        {confirmReset ? (
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              className="ds-btn ds-btn-ghost flex-1"
              onClick={() => setConfirmReset(false)}
            >
              Keep my world
            </button>
            <button
              type="button"
              className="ds-btn flex-1"
              style={{
                background: 'rgba(255,120,120,0.16)',
                color: '#ffb3b3',
                borderColor: 'rgba(255,120,120,0.4)',
              }}
              onClick={() => {
                resetGame();
                setConfirmReset(false);
              }}
            >
              Erase everything
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="ds-btn ds-btn-ghost mt-3 w-full"
            onClick={() => setConfirmReset(true)}
          >
            Start a new world
          </button>
        )}
      </Panel>

      <p className="pb-3 text-center text-[10.5px] leading-relaxed text-white/30">
        DreamScape · a calm place that remembers you
        <br />
        Built to be installed on desktop and mobile.
      </p>
    </div>
  );
}
