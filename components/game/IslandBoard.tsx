'use client';

import dynamic from 'next/dynamic';
import { useCallback, useMemo, useState } from 'react';
import { TERRAIN_ART } from '@/lib/game/art';
import {
  ITEMS,
  ITEM_IDS,
  SPECIES_BY_ID,
  TERRAIN,
  TERRAIN_IDS,
  type CareAction,
  type TerrainId,
} from '@/lib/game/content';
import { bondInfo } from '@/lib/game/engine';
import { playSound } from '@/lib/game/sound';
import { useGameStore } from '@/lib/game/store';
import { Icon } from './Icon';
import { Panel } from './ui';

const Island3D = dynamic(() => import('./Island3D'), {
  ssr: false,
  loading: () => (
    <div className="ds-3d-boot">
      <span className="ds-3d-boot-dot" />
      Raising your island…
    </div>
  ),
});

type Tool = { mode: 'item'; id: string } | { mode: 'terrain'; id: TerrainId } | { mode: 'erase' };

export default function IslandBoard() {
  const terrain = useGameStore((state) => state.terrain);
  const items = useGameStore((state) => state.items);
  const creatures = useGameStore((state) => state.creatures);
  const activeCreatureId = useGameStore((state) => state.activeCreatureId);
  const discoveries = useGameStore((state) => state.discoveries);
  const soundOn = useGameStore((state) => state.soundOn);
  const placeItem = useGameStore((state) => state.placeItem);
  const removeItem = useGameStore((state) => state.removeItem);
  const paintTerrain = useGameStore((state) => state.paintTerrain);
  const care = useGameStore((state) => state.care);

  const [tool, setTool] = useState<Tool>({ mode: 'item', id: 'tree' });
  const [tab, setTab] = useState<'items' | 'terrain'>('items');

  const foundCount = useMemo(
    () => Object.values(discoveries).reduce((sum, count) => sum + count, 0),
    [discoveries],
  );

  const activeCreature =
    creatures.find((creature) => creature.id === activeCreatureId) ?? creatures[0];
  const activeSpecies = activeCreature ? SPECIES_BY_ID[activeCreature.species] : null;
  const bond = activeCreature && activeSpecies ? bondInfo(activeSpecies, activeCreature.bondXp) : null;
  const bondLabel = bond ? bond.title : '';
  const roamTile = useMemo(() => {
    const free = items.reduce<number[]>((acc, item, index) => {
      if (!item && terrain[index] !== 'water') acc.push(index);
      return acc;
    }, []);
    if (free.length === 0 || !activeCreature) return -1;
    const seed = activeCreature.careCount * 5 + Math.floor(activeCreature.bondXp / 6);
    return free[seed % free.length];
  }, [items, activeCreature, terrain]);

  const handleTile = (index: number) => {
    if (tool.mode === 'erase') {
      if (items[index]) playSound('tap', soundOn);
      removeItem(index);
      return;
    }
    if (tool.mode === 'terrain') {
      paintTerrain(index, tool.id);
      playSound('tap', soundOn);
      return;
    }
    if (items[index] === tool.id) {
      removeItem(index);
      return;
    }
    placeItem(index, tool.id);
    playSound('place', soundOn);
  };

  const handleCare = useCallback(
    (action: CareAction) => {
      if (!activeCreature) return;
      care(activeCreature.id, action);
      playSound('care', soundOn);
    },
    [activeCreature, care, soundOn],
  );

  const selectedName =
    tool.mode === 'item'
      ? ITEMS[tool.id].name
      : tool.mode === 'terrain'
        ? TERRAIN[tool.id].name
        : 'Remove';
  const selectedLore =
    tool.mode === 'item'
      ? ITEMS[tool.id].lore
      : tool.mode === 'terrain'
        ? 'Paint the ground beneath any tile.'
        : 'Tap a tile to clear whatever sits on it.';

  return (
    <Panel className="overflow-hidden !p-0">
      <div className="ds-board-head">
        <div className="min-w-0">
          <p className="ds-board-title">{tab === 'items' ? 'Design your world' : 'Paint the ground'}</p>
          <p className="ds-board-hint">
            {tab === 'items' ? 'Tap a tile to place' : 'Tap a tile to repaint'}
          </p>
        </div>
        <div className="ds-seg" role="tablist" aria-label="Build mode">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'items'}
            className="ds-seg-btn"
            data-active={tab === 'items'}
            onClick={() => setTab('items')}
          >
            <Icon name="plus" size={12} strokeWidth={2.2} />
            Decorate
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'terrain'}
            className="ds-seg-btn"
            data-active={tab === 'terrain'}
            data-tone="cyan"
            onClick={() => setTab('terrain')}
          >
            <Icon name="brush" size={12} strokeWidth={2} />
            Terrain
          </button>
        </div>
      </div>

      <div className="ds-island-frame ds-island-frame--3d">
        <Island3D
          terrain={terrain}
          items={items}
          species={activeSpecies}
          creatureTile={roamTile}
          creatureName={activeCreature?.name ?? 'Your companion'}
          bondLabel={bondLabel}
          onTile={handleTile}
          onCare={handleCare}
        />
        <div className="ds-island-vignette" aria-hidden />
      </div>

      <div className="ds-board-foot">
        <span className="ds-tray-plate" aria-hidden>
          {tool.mode === 'item' ? (
            ITEMS[tool.id].emoji
          ) : tool.mode === 'terrain' ? (
            <span
              className="ds-tray-plate ds-tray-plate--tex !h-6 !w-6"
              style={{ backgroundImage: `url(${TERRAIN_ART[tool.id]})` }}
            />
          ) : (
            <Icon name="close" size={15} />
          )}
        </span>
        <div className="min-w-0">
          <p className="ds-board-foot-name truncate">{selectedName}</p>
          <p className="ds-board-foot-lore">{selectedLore}</p>
        </div>
      </div>

      {tab === 'items' ? (
        <div className="ds-tray" role="toolbar" aria-label="Decorations">
          {ITEM_IDS.map((id) => {
            const item = ITEMS[id];
            const locked = item.unlock > foundCount;
            const active = tool.mode === 'item' && tool.id === id;
            return (
              <button
                key={id}
                type="button"
                className="ds-tray-item"
                data-active={active}
                onClick={() => {
                  if (locked) return;
                  setTool({ mode: 'item', id });
                  playSound('tap', soundOn);
                }}
                aria-pressed={active}
                aria-label={`${item.name}${locked ? ' (locked)' : item.cost ? `, ${item.cost} essence` : ', free'}`}
                title={locked ? `Discover ${item.unlock} artifacts to unlock` : item.lore}
                style={locked ? { opacity: 0.4 } : undefined}
              >
                <span className="ds-tray-plate" aria-hidden>
                  {locked ? <Icon name="lock" size={15} /> : item.emoji}
                </span>
                <span className="ds-tray-name">{item.name}</span>
                {locked ? (
                  <span className="ds-tray-cost is-free">{item.unlock} ✦</span>
                ) : item.cost > 0 ? (
                  <span className="ds-tray-cost">{item.cost} 🫧</span>
                ) : (
                  <span className="ds-tray-cost is-free">free</span>
                )}
              </button>
            );
          })}
          <button
            type="button"
            className="ds-tray-item"
            data-active={tool.mode === 'erase'}
            onClick={() => setTool({ mode: 'erase' })}
            aria-pressed={tool.mode === 'erase'}
          >
            <span className="ds-tray-plate" aria-hidden>
              <Icon name="close" size={16} />
            </span>
            <span className="ds-tray-name">Remove</span>
            <span className="ds-tray-cost is-free">clear</span>
          </button>
        </div>
      ) : (
        <div className="ds-tray" role="toolbar" aria-label="Terrain">
          {TERRAIN_IDS.map((id) => {
            const entry = TERRAIN[id];
            const active = tool.mode === 'terrain' && tool.id === id;
            return (
              <button
                key={id}
                type="button"
                className="ds-tray-item"
                data-active={active}
                onClick={() => {
                  setTool({ mode: 'terrain', id });
                  playSound('tap', soundOn);
                }}
                aria-pressed={active}
              >
                <span
                  className="ds-tray-plate ds-tray-plate--tex"
                  style={{ backgroundImage: `url(${TERRAIN_ART[id]})` }}
                  aria-hidden
                />
                <span className="ds-tray-name">{entry.name}</span>
                <span className="ds-tray-cost is-free">paint</span>
              </button>
            );
          })}
          <button
            type="button"
            className="ds-tray-item"
            data-active={tool.mode === 'erase'}
            onClick={() => setTool({ mode: 'erase' })}
            aria-pressed={tool.mode === 'erase'}
          >
            <span className="ds-tray-plate" aria-hidden>
              <Icon name="close" size={16} />
            </span>
            <span className="ds-tray-name">Remove</span>
            <span className="ds-tray-cost is-free">clear</span>
          </button>
        </div>
      )}
    </Panel>
  );
}
