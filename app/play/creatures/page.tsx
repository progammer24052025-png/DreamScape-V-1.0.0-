'use client';

import { useState } from 'react';
import { CreatureArt } from '@/components/game/CreatureArt';
import { Icon } from '@/components/game/Icon';
import { Bar, Panel, SectionHeader, Sheet } from '@/components/game/ui';
import { SPECIES, SPECIES_BY_ID, type CareAction, type SpeciesId } from '@/lib/game/content';
import { bondInfo, creatureMood, driftNeeds } from '@/lib/game/engine';
import { playSound } from '@/lib/game/sound';
import { CREATURE_COST, useGameStore } from '@/lib/game/store';

const CARE: { action: CareAction; label: string; emoji: string }[] = [
  { action: 'pet', label: 'Pet', emoji: '🫶' },
  { action: 'feed', label: 'Feed', emoji: '🍓' },
  { action: 'play', label: 'Play', emoji: '🎾' },
  { action: 'sing', label: 'Sing', emoji: '🎶' },
];

export default function CreaturesPage() {
  const creatures = useGameStore((state) => state.creatures);
  const activeId = useGameStore((state) => state.activeCreatureId);
  const essence = useGameStore((state) => state.essence);
  const soundOn = useGameStore((state) => state.soundOn);
  const care = useGameStore((state) => state.care);
  const adoptCreature = useGameStore((state) => state.adoptCreature);
  const setActiveCreature = useGameStore((state) => state.setActiveCreature);

  const [pendingSpecies, setPendingSpecies] = useState<SpeciesId | null>(null);
  const [newName, setNewName] = useState('');

  const ownedSpecies = new Set(creatures.map((creature) => creature.species));
  const pending = pendingSpecies ? SPECIES_BY_ID[pendingSpecies] : null;

  return (
    <div className="space-y-4">
      <div>
        <p className="ds-eyebrow">Companions</p>
        <h1 className="ds-title mt-1.5">Creature grove</h1>
        <p className="ds-subtitle mt-1.5 max-w-[54ch]">
          They grow with attention, not with time. Feed, play, sing and pet — each companion has a
          favourite.
        </p>
      </div>

      {creatures.map((creature) => {
        const species = SPECIES_BY_ID[creature.species];
        const bond = bondInfo(species, creature.bondXp);
        const needs = driftNeeds(creature, Date.now());
        const mood = creatureMood(needs.hunger, needs.joy);
        const isActive = creature.id === activeId;
        return (
          <Panel key={creature.id} className="relative overflow-hidden">
            {isActive ? (
              <span className="absolute right-3 top-3 rounded-full border border-[#ffd66b55] bg-[#ffd66b1f] px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.08em] text-[#ffe1a1]">
                On your island
              </span>
            ) : null}
            <div className="flex items-center gap-3.5">
              <CreatureArt species={species} size={68} />
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-extrabold tracking-[-0.015em] text-white">
                  {creature.name}
                </p>
                <p className="ds-subtitle">
                  {species.stages[bond.stage]} · {species.element} · {mood.emoji} {mood.label}
                </p>
                <p className="mt-1.5 text-[9.5px] font-bold uppercase tracking-[0.12em] text-white/38">
                  Bond: {bond.title} · {bond.isMax ? 'max' : `${bond.into}/${bond.need}`}
                </p>
                <Bar value={bond.percent} className="mt-1.5" />
              </div>
            </div>

            <p className="ds-subtitle mt-3">{species.blurb}</p>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <p className="mb-1 flex justify-between text-[10.5px] font-semibold text-white/50">
                  <span>Fullness</span>
                  <span>{needs.hunger}%</span>
                </p>
                <Bar value={needs.hunger} color="linear-gradient(90deg,#ffb27a,#ffd66b)" />
              </div>
              <div>
                <p className="mb-1 flex justify-between text-[10.5px] font-semibold text-white/50">
                  <span>Joy</span>
                  <span>{needs.joy}%</span>
                </p>
                <Bar value={needs.joy} color="linear-gradient(90deg,#ffb5d5,#c9a6ff)" />
              </div>
            </div>

            <div className="mt-3 grid grid-cols-4 gap-2">
              {CARE.map((entry) => {
                const favourite = species.likes.includes(entry.action);
                return (
                  <button
                    key={entry.action}
                    type="button"
                    className="ds-panel ds-panel-tight flex flex-col items-center gap-1 py-2 transition hover:bg-white/10"
                    style={favourite ? { borderColor: 'rgba(255,214,107,0.4)' } : undefined}
                    onClick={() => {
                      care(creature.id, entry.action);
                      playSound('care', soundOn);
                    }}
                    aria-label={`${entry.label} ${creature.name}`}
                  >
                    <span className="text-lg" aria-hidden>
                      {entry.emoji}
                    </span>
                    <span className="text-[9.5px] font-bold text-white/70">{entry.label}</span>
                    {favourite ? (
                      <span className="text-[8px] font-bold uppercase tracking-wide text-[#ffe1a1]">
                        loves
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            {!isActive ? (
              <button
                type="button"
                className="ds-btn ds-btn-ghost mt-2.5 w-full !py-2 !text-[12px]"
                onClick={() => setActiveCreature(creature.id)}
              >
                Bring to your island
              </button>
            ) : null}
          </Panel>
        );
      })}

      <Panel>
        <SectionHeader
          emoji="✨"
          title="Invite another companion"
          subtitle={`${creatures.length}/8 living here · ${CREATURE_COST} essence each`}
        />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {SPECIES.map((species) => {
            const owned = ownedSpecies.has(species.id);
            const affordable = essence >= CREATURE_COST;
            return (
              <button
                key={species.id}
                type="button"
                disabled={owned}
                onClick={() => {
                  setPendingSpecies(species.id);
                  setNewName(species.name);
                }}
                className="ds-panel ds-panel-tight flex items-center gap-2.5 p-2.5 text-left transition hover:bg-white/10"
                style={owned ? { opacity: 0.4 } : !affordable ? { opacity: 0.6 } : undefined}
              >
                <CreatureArt species={species} size={42} dim={owned} />
                <span className="min-w-0">
                  <span className="block truncate text-[11.5px] font-extrabold text-white">
                    {species.name}
                  </span>
                  <span className="block text-[9.5px] text-white/45">
                    {owned ? 'At home' : `${CREATURE_COST} essence`}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <p className="ds-subtitle mt-3">
          Earn essence by caring, exploring, writing memories and completing daily quests.
        </p>
      </Panel>

      <Sheet
        open={Boolean(pending)}
        onClose={() => setPendingSpecies(null)}
        label="Adopt a companion"
      >
        {pending ? (
          <div>
            <div className="flex items-center gap-4">
              <CreatureArt species={pending} size={92} />
              <div>
                <p className="ds-eyebrow">New companion</p>
                <h3 className="ds-title mt-1 !text-[22px]">{pending.name}</h3>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.1em] text-white/40">
                  {pending.element} · {pending.trait}
                </p>
              </div>
            </div>
            <p className="ds-subtitle mt-3">{pending.blurb}</p>
            <label className="ds-eyebrow mb-1.5 mt-4 block" htmlFor="adopt-name">
              Name your companion
            </label>
            <input
              id="adopt-name"
              className="ds-field"
              value={newName}
              maxLength={20}
              onChange={(event) => setNewName(event.target.value)}
            />
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                className="ds-btn ds-btn-ghost flex-1"
                onClick={() => setPendingSpecies(null)}
              >
                Not now
              </button>
              <button
                type="button"
                className="ds-btn ds-btn-primary flex-[2]"
                onClick={() => {
                  const adopted = adoptCreature(pending.id, newName);
                  if (adopted) {
                    playSound('discover', soundOn);
                    setPendingSpecies(null);
                  }
                }}
              >
                Adopt for {CREATURE_COST}
                <Icon name="droplet" size={14} strokeWidth={2} />
              </button>
            </div>
          </div>
        ) : null}
      </Sheet>
    </div>
  );
}
