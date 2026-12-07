'use client';

import { useMemo, useState } from 'react';
import { BIOMES, DREAMER_NAMES, SPECIES, type BiomeId, type SpeciesId } from '@/lib/game/content';
import { playSound } from '@/lib/game/sound';
import { useGameStore } from '@/lib/game/store';
import { CreatureArt } from './CreatureArt';
import { Panel } from './ui';

const STEPS = ['You', 'Your world', 'Your companion'] as const;

export default function Onboarding() {
  const startWorld = useGameStore((state) => state.startWorld);
  const soundOn = useGameStore((state) => state.soundOn);
  const [step, setStep] = useState(0);
  const [playerName, setPlayerName] = useState(
    () => DREAMER_NAMES[Math.floor(Math.random() * DREAMER_NAMES.length)],
  );
  const [worldName, setWorldName] = useState('');
  const [biome, setBiome] = useState<BiomeId>('meadow');
  const [species, setSpecies] = useState<SpeciesId>('lumifox');
  const [creatureName, setCreatureName] = useState('');

  const chosenBiome = useMemo(
    () => BIOMES.find((entry) => entry.id === biome) ?? BIOMES[0],
    [biome],
  );
  const chosenSpecies = useMemo(
    () => SPECIES.find((entry) => entry.id === species) ?? SPECIES[0],
    [species],
  );

  const next = () => {
    playSound('tap', soundOn);
    if (step === 1 && !worldName.trim()) {
      setWorldName(`${playerName || 'Dreamer'}'s Island`);
    }
    setStep((value) => Math.min(STEPS.length - 1, value + 1));
  };

  const begin = () => {
    playSound('discover', soundOn);
    startWorld({
      playerName,
      biome,
      worldName: worldName.trim() || `${playerName || 'Dreamer'}'s Island`,
      species,
      creatureName: creatureName.trim() || chosenSpecies.name,
    });
  };

  return (
    <div className="ds-app ds-shell">
      <div className="ds-stars" aria-hidden />
      <div className="ds-main !pb-8 flex min-h-[100dvh] w-full max-w-[560px] flex-col justify-center">
        <div className="mb-5 flex items-center justify-center gap-2">
          {STEPS.map((label, index) => (
            <div key={label} className="flex items-center gap-2">
              <span
                className="h-1.5 rounded-full transition-all duration-300"
                style={{
                  width: index === step ? 30 : 12,
                  background:
                    index <= step
                      ? 'linear-gradient(90deg,#8e7cff,#7fe7ff)'
                      : 'rgba(255,255,255,0.18)',
                }}
              />
            </div>
          ))}
        </div>

        {step === 0 ? (
          <div className="ds-rise">
            <div className="mb-5 text-center">
              <div className="ds-splash-mark mb-3" aria-hidden>
                🌙
              </div>
              <p className="ds-eyebrow">A world is waiting</p>
              <h1 className="ds-title mt-2">Who is dreaming?</h1>
              <p className="ds-subtitle mx-auto mt-2 max-w-[34ch]">
                Every island in DreamScape belongs to one person. This one will belong to you.
              </p>
            </div>
            <Panel>
              <label className="ds-eyebrow mb-1.5 block" htmlFor="dreamer-name">
                Dreamer name
              </label>
              <input
                id="dreamer-name"
                className="ds-field"
                value={playerName}
                maxLength={24}
                autoComplete="off"
                onChange={(event) => setPlayerName(event.target.value)}
                placeholder="Wisp"
              />
              <p className="ds-subtitle mt-3">You can change this later, whenever you like.</p>
            </Panel>
            <button type="button" className="ds-btn ds-btn-primary mt-4 w-full" onClick={next}>
              Continue
            </button>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="ds-rise">
            <div className="mb-4 text-center">
              <p className="ds-eyebrow">Step two</p>
              <h1 className="ds-title mt-2">Shape your world</h1>
              <p className="ds-subtitle mx-auto mt-2 max-w-[36ch]">
                Pick the sky you want to wake up under. You can repaint it whenever your mood
                changes.
              </p>
            </div>
            <Panel>
              <label className="ds-eyebrow mb-1.5 block" htmlFor="world-name">
                Island name
              </label>
              <input
                id="world-name"
                className="ds-field"
                value={worldName}
                maxLength={32}
                autoComplete="off"
                onChange={(event) => setWorldName(event.target.value)}
                placeholder="e.g. Sleeping Harbor"
              />
            </Panel>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {BIOMES.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => {
                    setBiome(entry.id);
                    playSound('tap', soundOn);
                  }}
                  className="ds-panel ds-panel-tight flex items-center gap-3 p-3 text-left transition"
                  style={{
                    borderColor: biome === entry.id ? 'rgba(255,217,102,0.75)' : undefined,
                    boxShadow: biome === entry.id ? '0 0 0 1px rgba(255,217,102,0.35)' : undefined,
                  }}
                  aria-pressed={biome === entry.id}
                >
                  <span
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-xl"
                    style={{ background: entry.sky }}
                    aria-hidden
                  >
                    {entry.emoji}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[13px] font-extrabold text-white">
                      {entry.name}
                    </span>
                    <span className="block text-[11px] leading-snug text-white/55">
                      {entry.blurb}
                    </span>
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                className="ds-btn ds-btn-ghost flex-1"
                onClick={() => setStep(0)}
              >
                Back
              </button>
              <button type="button" className="ds-btn ds-btn-primary flex-[2]" onClick={next}>
                Continue
              </button>
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="ds-rise">
            <div className="mb-4 text-center">
              <p className="ds-eyebrow">Step three</p>
              <h1 className="ds-title mt-2">Choose a companion</h1>
              <p className="ds-subtitle mx-auto mt-2 max-w-[36ch]">
                One creature will live on your island, grow with you and remember how you treat it.
              </p>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {SPECIES.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => {
                    setSpecies(entry.id);
                    playSound('tap', soundOn);
                  }}
                  className="ds-panel ds-panel-tight flex flex-col items-center gap-1.5 p-2"
                  style={{
                    borderColor: species === entry.id ? 'rgba(255,214,107,0.75)' : undefined,
                    background: species === entry.id ? 'rgba(255,214,107,0.12)' : undefined,
                  }}
                  aria-pressed={species === entry.id}
                  title={entry.name}
                >
                  <CreatureArt species={entry} size={44} dim={species !== entry.id} />
                  <span className="text-[9px] font-bold text-white/80">{entry.name}</span>
                </button>
              ))}
            </div>

            <Panel className="mt-3">
              <div className="flex items-center gap-3">
                <CreatureArt species={chosenSpecies} size={54} />
                <div className="min-w-0">
                  <p className="text-[13.5px] font-extrabold text-white">{chosenSpecies.name}</p>
                  <p className="mt-1 text-[9.5px] font-bold uppercase tracking-[0.1em] text-white/40">
                    {chosenSpecies.element} · {chosenSpecies.trait}
                  </p>
                </div>
              </div>
              <p className="ds-subtitle mt-2.5">{chosenSpecies.blurb}</p>
              <div className="mt-3">
                <label className="ds-eyebrow mb-1.5 block" htmlFor="creature-name">
                  Give them a name
                </label>
                <input
                  id="creature-name"
                  className="ds-field"
                  value={creatureName}
                  maxLength={20}
                  autoComplete="off"
                  onChange={(event) => setCreatureName(event.target.value)}
                  placeholder={chosenSpecies.name}
                />
              </div>
            </Panel>

            <p className="ds-subtitle mt-3 text-center">
              You will wake up on{' '}
              <span className="font-bold text-white/85">
                {worldName.trim() || `${playerName}'s Island`}
              </span>{' '}
              under a <span className="font-bold text-white/85">{chosenBiome.name}</span> sky.
            </p>

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                className="ds-btn ds-btn-ghost flex-1"
                onClick={() => setStep(1)}
              >
                Back
              </button>
              <button type="button" className="ds-btn ds-btn-primary flex-[2]" onClick={begin}>
                Wake up there ✨
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
