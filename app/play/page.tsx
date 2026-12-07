'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import IslandBoard from '@/components/game/IslandBoard';
import { CreatureArt } from '@/components/game/CreatureArt';
import { Icon } from '@/components/game/Icon';
import { Panel, SectionHeader } from '@/components/game/ui';
import { BIOME_BY_ID, SPECIES_BY_ID } from '@/lib/game/content';
import {
  creatureMood,
  currentEvent,
  dailyQuests,
  driftNeeds,
  nextEventEndsIn,
} from '@/lib/game/engine';
import { useGameStore } from '@/lib/game/store';

export default function IslandPage() {
  const worldName = useGameStore((state) => state.worldName);
  const playerName = useGameStore((state) => state.playerName);
  const biome = useGameStore((state) => state.biome);
  const essence = useGameStore((state) => state.essence);
  const creatures = useGameStore((state) => state.creatures);
  const activeCreatureId = useGameStore((state) => state.activeCreatureId);
  const items = useGameStore((state) => state.items);
  const memories = useGameStore((state) => state.memories);
  const streakDays = useGameStore((state) => state.streakDays);
  const dailyClaimed = useGameStore((state) => state.dailyClaimed);
  const claimedQuests = useGameStore((state) => state.claimedQuests);
  const day = useGameStore((state) => state.day);
  const claimDaily = useGameStore((state) => state.claimDaily);
  const claimQuest = useGameStore((state) => state.claimQuest);

  const event = useMemo(() => currentEvent(), []);
  const quests = useMemo(() => dailyQuests(), []);
  const gift = 5 + Math.min(streakDays, 7);
  const claimedToday = dailyClaimed !== null;

  const creature = creatures.find((entry) => entry.id === activeCreatureId) ?? creatures[0];
  const species = creature ? SPECIES_BY_ID[creature.species] : null;
  const needs = creature ? driftNeeds(creature, Date.now()) : { hunger: 0, joy: 0 };
  const mood = creatureMood(needs.hunger, needs.joy);
  const decor = items.filter(Boolean).length;

  return (
    <div className="space-y-4">
      <div>
        <p className="ds-eyebrow">
          {BIOME_BY_ID[biome].name} · {decor} decorations
        </p>
        <h1 className="ds-title mt-1.5">{worldName}</h1>
        <p className="ds-subtitle mt-1.5 max-w-[52ch]">
          Welcome back, {playerName || 'Dreamer'}. Your island kept everything exactly where you left
          it.
        </p>
      </div>

      <div className="ds-panel flex items-center gap-3 !rounded-2xl p-3">
        <span className="ds-feature-icon !h-9 !w-9 !rounded-[11px] text-[17px]" aria-hidden>
          {event.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2 text-[12.5px] font-extrabold text-white">
            {event.name}
            <span className="rounded-full border border-white/10 bg-white/10 px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.1em] text-white/50">
              {nextEventEndsIn()}
            </span>
          </p>
          <p className="ds-subtitle mt-0.5">{event.perk}</p>
        </div>
      </div>

      <IslandBoard />

      {creature && species ? (
        <Link href="/play/creatures" className="block">
          <Panel className="flex items-center gap-3.5">
            <CreatureArt species={species} size={58} />
            <div className="min-w-0 flex-1">
              <p className="text-[13.5px] font-extrabold tracking-[-0.01em] text-white">
                {creature.name}{' '}
                <span className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-white/40">
                  {species.stages[0]}
                </span>
              </p>
              <p className="ds-subtitle mt-0.5">
                {mood.emoji} {mood.label} · {species.trait} {species.name}
              </p>
              <div className="ds-bar mt-2">
                <div
                  className="ds-bar-fill"
                  style={{
                    width: `${creature.bondXp === 0 ? 3 : Math.min(100, (creature.bondXp / 560) * 100)}%`,
                  }}
                />
              </div>
            </div>
            <Icon name="chevron" size={16} className="text-white/30" />
          </Panel>
        </Link>
      ) : null}

      <Panel>
        <SectionHeader
          emoji="🌙"
          title="Today on your island"
          subtitle={`Day ${streakDays} of returning · ${memories.length} memories planted`}
        />
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <p className="text-[12.5px] font-bold text-white">Daily gift</p>
            <p className="ds-subtitle">
              {claimedToday
                ? 'Claimed — come back tomorrow.'
                : `${gift} dream essence for showing up.`}
            </p>
          </div>
          <button
            type="button"
            className="ds-btn ds-btn-gold !py-2 !text-[13px]"
            disabled={claimedToday}
            onClick={() => claimDaily(gift)}
          >
            {claimedToday ? (
              <>
                <Icon name="check" size={14} strokeWidth={2.4} /> Claimed
              </>
            ) : (
              `Claim +${gift}`
            )}
          </button>
        </div>

        <div className="ds-divider my-3.5" />

        <div className="space-y-3">
          {quests.map((quest) => {
            const progress = Math.min(quest.target, day[quest.metric]);
            const done = progress >= quest.target;
            const claimed = claimedQuests.includes(quest.id);
            return (
              <div key={quest.id} className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-semibold text-white/85">{quest.label}</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="ds-bar flex-1">
                      <div
                        className="ds-bar-fill"
                        style={{ width: `${Math.round((progress / quest.target) * 100)}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-bold tabular-nums text-white/40">
                      {progress}/{quest.target}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className="ds-btn ds-btn-ghost !px-2.5 !py-1.5 !text-[11px]"
                  disabled={!done || claimed}
                  onClick={() => claimQuest(quest.id)}
                  style={
                    done && !claimed
                      ? { borderColor: 'rgba(255,214,107,0.5)', color: '#ffe1a1' }
                      : undefined
                  }
                >
                  {claimed ? <Icon name="check" size={13} strokeWidth={2.6} /> : `+${quest.reward}`}
                </button>
              </div>
            );
          })}
        </div>
      </Panel>

      <div className="grid grid-cols-2 gap-2.5">
        <Link href="/play/journal" className="ds-feature-card !p-3.5">
          <span className="ds-feature-icon !h-8 !w-8 !rounded-[10px]">
            <Icon name="book" size={16} />
          </span>
          <p className="mt-2 text-[12px] font-extrabold text-white">Memory garden</p>
          <p className="ds-subtitle mt-1 !text-[11px]">
            {memories.length === 0
              ? 'Plant your first memory.'
              : `${memories.length} flowers growing.`}
          </p>
        </Link>
        <Link href="/play/explore" className="ds-feature-card !p-3.5">
          <span className="ds-feature-icon !h-8 !w-8 !rounded-[10px]">
            <Icon name="compass" size={16} />
          </span>
          <p className="mt-2 text-[12px] font-extrabold text-white">Dream islands</p>
          <p className="ds-subtitle mt-1 !text-[11px]">
            Visit another world and find something rare.
          </p>
        </Link>
      </div>

      <p className="pb-2 text-center text-[10.5px] text-white/25">
        Your world is saved on this device · {essence} dream essence
      </p>
    </div>
  );
}
