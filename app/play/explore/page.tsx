'use client';

import { useMemo, useState } from 'react';
import { CreatureArt } from '@/components/game/CreatureArt';
import { Icon } from '@/components/game/Icon';
import { Panel, Sheet } from '@/components/game/ui';
import { SCENE_ART } from '@/lib/game/art';
import { BIOME_BY_ID } from '@/lib/game/content';
import {
  currentEvent,
  dayKey,
  formatRelative,
  generateIslands,
  nextEventEndsIn,
  type DreamIsland,
} from '@/lib/game/engine';
import { playSound } from '@/lib/game/sound';
import { useGameStore } from '@/lib/game/store';

export default function ExplorePage() {
  const [seed] = useState(() => dayKey());
  const islands = useMemo(() => generateIslands(seed, 6), [seed]);
  const event = useMemo(() => currentEvent(), []);

  const visited = useGameStore((state) => state.visited);
  const traces = useGameStore((state) => state.traces);
  const soundOn = useGameStore((state) => state.soundOn);
  const visitIsland = useGameStore((state) => state.visitIsland);
  const explore = useGameStore((state) => state.explore);
  const leaveTrace = useGameStore((state) => state.leaveTrace);

  const [openIsland, setOpenIsland] = useState<DreamIsland | null>(null);
  const [found, setFound] = useState<{ name: string; emoji: string } | null>(null);
  const [trace, setTrace] = useState('');

  const open = (island: DreamIsland) => {
    setOpenIsland(island);
    setFound(null);
    setTrace('');
    visitIsland(island.id);
    playSound('tap', soundOn);
  };

  return (
    <div className="space-y-4">
      <div>
        <p className="ds-eyebrow">Discovery</p>
        <h1 className="ds-title mt-1.5">Dream islands</h1>
        <p className="ds-subtitle mt-1.5 max-w-[56ch]">
          These worlds drift past your island each day. Step onto one, listen for something hidden,
          and leave a trace of yourself.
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
          <p className="ds-subtitle mt-0.5">{event.description}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {islands.map((island) => {
          const biome = BIOME_BY_ID[island.biome];
          const seen = visited.includes(island.id);
          return (
            <button
              key={island.id}
              type="button"
              onClick={() => open(island)}
              className="ds-panel overflow-hidden text-left transition duration-200 hover:-translate-y-0.5 hover:bg-white/10"
            >
              <div className="relative h-28 overflow-hidden">
                <div className="absolute inset-0" style={{ background: biome.sky }} />
                <div
                  className="ds-scene-art"
                  style={{ backgroundImage: `url(${SCENE_ART.clouds})`, opacity: 0.55 }}
                  aria-hidden
                />
                <div
                  className="absolute inset-0"
                  style={{ background: biome.sky, opacity: 0.34, mixBlendMode: 'soft-light' }}
                  aria-hidden
                />
                {island.scene.slice(0, 3).map((item, index) => (
                  <span
                    key={`${island.id}-${index}`}
                    className="ds-scene-item !text-[15px]"
                    style={{
                      left: `${item.x}%`,
                      top: `${item.y}%`,
                      animationDelay: `${index * 0.4}s`,
                    }}
                    aria-hidden
                  >
                    {item.emoji}
                  </span>
                ))}
                <div className="absolute bottom-2 right-2">
                  <CreatureArt species={island.species} size={40} />
                </div>
                <span className="absolute left-2 top-2 rounded-full border border-white/15 bg-black/40 px-1.5 py-0.5 text-[8.5px] font-bold text-white/75 backdrop-blur-sm">
                  {biome.emoji} {biome.name}
                </span>
                {seen ? (
                  <span className="absolute bottom-2 left-2 rounded-full border border-white/15 bg-black/45 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide text-white/65">
                    visited
                  </span>
                ) : null}
              </div>
              <div className="p-2.5">
                <p className="truncate text-[12px] font-extrabold text-white">{island.name}</p>
                <p className="truncate text-[10.5px] text-white/45">kept by {island.dreamer}</p>
              </div>
            </button>
          );
        })}
      </div>

      {traces.length > 0 ? (
        <Panel>
          <p className="ds-eyebrow mb-2">Traces you left</p>
          <div className="space-y-2">
            {traces.slice(0, 5).map((entry) => (
              <div key={entry.id} className="ds-panel ds-panel-tight p-2.5">
                <p className="text-[11.5px] text-white/85">“{entry.message}”</p>
                <p className="mt-1 text-[10px] text-white/40">
                  left on {entry.islandName} for {entry.dreamer} · {formatRelative(entry.createdAt)}
                </p>
              </div>
            ))}
          </div>
        </Panel>
      ) : null}

      <p className="pb-2 text-center text-[10.5px] text-white/25">
        New islands arrive every morning.
      </p>

      <Sheet open={Boolean(openIsland)} onClose={() => setOpenIsland(null)} label="Dream island">
        {openIsland ? (
          <div>
            <div className="relative mb-4 h-44 overflow-hidden rounded-2xl border border-white/10">
              <div className="absolute inset-0" style={{ background: BIOME_BY_ID[openIsland.biome].sky }} />
              <div
                className="ds-scene-art"
                style={{ backgroundImage: `url(${SCENE_ART.clouds})`, opacity: 0.5 }}
                aria-hidden
              />
              {openIsland.scene.slice(0, 4).map((item, index) => (
                <span
                  key={`${openIsland.id}-scene-${index}`}
                  className="ds-scene-item !text-[22px]"
                  style={{
                    left: `${item.x}%`,
                    top: `${item.y}%`,
                    animationDelay: `${index * 0.35}s`,
                  }}
                  aria-hidden
                >
                  {item.emoji}
                </span>
              ))}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2">
                <CreatureArt species={openIsland.species} size={78} />
              </div>
            </div>

            <p className="ds-eyebrow">
              {BIOME_BY_ID[openIsland.biome].name} · kept by {openIsland.dreamer}
            </p>
            <h3 className="ds-title mt-1 !text-[21px]">{openIsland.name}</h3>
            <p className="ds-subtitle mt-2">{openIsland.note}</p>
            <p className="ds-subtitle mt-1">
              {openIsland.species.name} wanders here, {openIsland.species.trait.toLowerCase()} and
              unbothered.
            </p>

            {found ? (
              <div className="ds-panel ds-panel-tight mt-4 p-4 text-center">
                <p className="text-3xl" aria-hidden>
                  {found.emoji}
                </p>
                <p className="mt-1 text-[13px] font-extrabold text-white">
                  You found the {found.name}
                </p>
                <p className="ds-subtitle mt-1">It is safe in your collection now.</p>
              </div>
            ) : (
              <button
                type="button"
                className="ds-btn ds-btn-primary mt-4 w-full"
                onClick={() => {
                  const artifact = explore(openIsland.id);
                  setFound(artifact);
                  playSound('discover', soundOn);
                }}
              >
                <Icon name="compass" size={16} />
                Wander and search
              </button>
            )}

            <div className="ds-divider my-4" />

            <label className="ds-eyebrow mb-1.5 block" htmlFor="trace-message">
              Leave a trace for {openIsland.dreamer}
            </label>
            <textarea
              id="trace-message"
              className="ds-field min-h-[70px] resize-none"
              maxLength={160}
              value={trace}
              onChange={(event) => setTrace(event.target.value)}
              placeholder="A few words they will find later…"
            />
            <button
              type="button"
              className="ds-btn ds-btn-ghost mt-2 w-full !py-2 !text-[12.5px]"
              disabled={!trace.trim()}
              onClick={() => {
                leaveTrace(openIsland.name, openIsland.dreamer, trace);
                playSound('care', soundOn);
                setTrace('');
              }}
            >
              Leave trace 💌
            </button>
          </div>
        ) : null}
      </Sheet>
    </div>
  );
}
