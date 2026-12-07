'use client';

import { useMemo } from 'react';
import { Panel, SectionHeader, Stat } from '@/components/game/ui';
import { ACHIEVEMENTS, ARTIFACTS, RARITY_STYLE } from '@/lib/game/content';
import { achievementTargets } from '@/lib/game/engine';
import { useGameStore, metricsOf } from '@/lib/game/store';

export default function CollectionPage() {
  const discoveries = useGameStore((state) => state.discoveries);
  const achievements = useGameStore((state) => state.achievements);
  const essence = useGameStore((state) => state.essence);
  const streakDays = useGameStore((state) => state.streakDays);
  const totalVisits = useGameStore((state) => state.totalVisits);
  const creatures = useGameStore((state) => state.creatures);
  const items = useGameStore((state) => state.items);
  const memories = useGameStore((state) => state.memories);

  const metrics = useMemo(
    () => metricsOf({ items, creatures, memories, discoveries, totalVisits, streakDays }),
    [items, creatures, memories, discoveries, totalVisits, streakDays],
  );

  const achievementRows = achievementTargets(metrics);
  const totalArtifacts = Object.values(discoveries).reduce((sum, count) => sum + count, 0);

  return (
    <div className="space-y-4">
      <div>
        <p className="ds-eyebrow">Everything you have kept</p>
        <h1 className="ds-title mt-1">Collection</h1>
        <p className="ds-subtitle mt-1">
          Artifacts from other islands, and the quiet milestones of your own.
        </p>
      </div>

      <div className="grid grid-cols-4 gap-2">
        <Stat label="Essence" value={essence} emoji="🫧" />
        <Stat label="Artifacts" value={totalArtifacts} emoji="🏺" />
        <Stat label="Badges" value={`${achievements.length}/${ACHIEVEMENTS.length}`} emoji="🏅" />
        <Stat label="Streak" value={`${streakDays}d`} emoji="🔥" />
      </div>

      <Panel>
        <SectionHeader
          emoji="🏺"
          title="Artifact cabinet"
          subtitle={`${Object.keys(discoveries).length}/${ARTIFACTS.length} unique artifacts found`}
        />
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {ARTIFACTS.map((artifact) => {
            const count = discoveries[artifact.id] ?? 0;
            const style = RARITY_STYLE[artifact.rarity];
            return (
              <div
                key={artifact.id}
                className={`ds-panel ds-panel-tight p-2 text-center ${count ? '' : 'ds-locked'}`}
                style={count ? { borderColor: `${style.color}55` } : undefined}
                title={count ? artifact.lore : 'Not discovered yet'}
              >
                <p className="text-2xl" aria-hidden>
                  {count ? artifact.emoji : '❔'}
                </p>
                <p className="mt-1 truncate text-[10px] font-bold text-white/85">
                  {count ? artifact.name : 'Unknown'}
                </p>
                <p
                  className="text-[8.5px] font-bold uppercase tracking-wider"
                  style={{ color: count ? style.color : 'rgba(255,255,255,0.3)' }}
                >
                  {style.label}
                </p>
                {count > 1 ? <p className="text-[8.5px] text-white/40">×{count}</p> : null}
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel>
        <SectionHeader
          emoji="🏅"
          title="Achievements"
          subtitle="They arrive on their own. No rush."
        />
        <div className="space-y-3">
          {achievementRows.map(({ achievement, percent, complete, value }) => (
            <div key={achievement.id} className="flex items-center gap-3">
              <span
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-lg"
                style={{
                  background: complete ? 'rgba(255,217,102,0.16)' : 'rgba(255,255,255,0.05)',
                  border: `1px solid ${complete ? 'rgba(255,217,102,0.4)' : 'rgba(255,255,255,0.08)'}`,
                  filter: complete ? undefined : 'grayscale(0.7)',
                }}
                aria-hidden
              >
                {achievement.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate text-[12px] font-bold text-white/90">{achievement.name}</p>
                  <span className="shrink-0 text-[10px] font-semibold text-white/40">
                    {Math.min(value, achievement.target)}/{achievement.target}
                  </span>
                </div>
                <p className="text-[10.5px] text-white/45">{achievement.description}</p>
                <div className="ds-bar mt-1.5">
                  <div
                    className="ds-bar-fill"
                    style={{
                      width: `${percent}%`,
                      background: complete ? 'linear-gradient(90deg,#ffe08a,#ffc84d)' : undefined,
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <p className="pb-2 text-center text-[10.5px] text-white/30">
        {metrics.placed} decorations · {metrics.care} cares given · {metrics.visits} islands visited
      </p>
    </div>
  );
}
