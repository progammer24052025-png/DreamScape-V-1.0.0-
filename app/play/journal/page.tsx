'use client';

import { useState } from 'react';
import { Panel, SectionHeader } from '@/components/game/ui';
import { formatRelative } from '@/lib/game/engine';
import { playSound } from '@/lib/game/sound';
import { useGameStore } from '@/lib/game/store';

const MOODS = [
  { key: 'peaceful', emoji: '🌿', label: 'Peaceful' },
  { key: 'happy', emoji: '🌼', label: 'Happy' },
  { key: 'wonder', emoji: '✨', label: 'Wonder' },
  { key: 'heavy', emoji: '🌧️', label: 'Heavy' },
  { key: 'hopeful', emoji: '🌤️', label: 'Hopeful' },
];

const MOOD_EMOJI: Record<string, string> = MOODS.reduce(
  (acc, mood) => ({ ...acc, [mood.key]: mood.emoji }),
  {},
);

export default function JournalPage() {
  const memories = useGameStore((state) => state.memories);
  const addMemory = useGameStore((state) => state.addMemory);
  const removeMemory = useGameStore((state) => state.removeMemory);
  const soundOn = useGameStore((state) => state.soundOn);

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [mood, setMood] = useState('peaceful');

  const plant = () => {
    if (!body.trim()) return;
    addMemory(title, body, mood);
    playSound('care', soundOn);
    setTitle('');
    setBody('');
  };

  return (
    <div className="space-y-4">
      <div>
        <p className="ds-eyebrow">Memory garden</p>
        <h1 className="ds-title mt-1">Small things worth keeping</h1>
        <p className="ds-subtitle mt-1">
          Every memory you write grows a flower on your island. Nothing is ever ranked, only
          remembered.
        </p>
      </div>

      <Panel>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <div className="flex flex-1 flex-wrap gap-1.5">
            {memories.slice(0, 14).map((memory, index) => (
              <span
                key={memory.id}
                className="ds-memory-flower"
                style={{ animationDelay: `${index * 0.15}s` }}
                title={memory.title}
                aria-hidden
              >
                {MOOD_EMOJI[memory.mood] ?? '🌸'}
              </span>
            ))}
            {Array.from({ length: Math.max(0, 5 - memories.length) }, (_, index) => (
              <span
                key={`empty-${index}`}
                className="ds-memory-flower"
                style={{ opacity: 0.18 }}
                aria-hidden
              >
                ·
              </span>
            ))}
          </div>
          <span className="text-[10.5px] font-semibold text-white/45">
            {memories.length} flowers
          </span>
        </div>

        <div className="ds-divider mb-3" />

        <SectionHeader
          emoji="🌱"
          title="Plant a memory"
          subtitle="A moment, a thought, something you noticed."
        />
        <input
          className="ds-field mb-2"
          value={title}
          maxLength={48}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Give it a name (optional)"
          aria-label="Memory title"
        />
        <textarea
          className="ds-field min-h-[90px] resize-none"
          value={body}
          maxLength={600}
          onChange={(event) => setBody(event.target.value)}
          placeholder="Today the light through the trees looked like…"
          aria-label="Memory"
        />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {MOODS.map((entry) => (
            <button
              key={entry.key}
              type="button"
              onClick={() => setMood(entry.key)}
              className="ds-chip"
              style={
                mood === entry.key
                  ? {
                    borderColor: 'rgba(255,217,102,0.6)',
                    background: 'rgba(255,217,102,0.16)',
                    color: '#ffe9a6',
                  }
                  : undefined
              }
              aria-pressed={mood === entry.key}
            >
              <span aria-hidden>{entry.emoji}</span> {entry.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="ds-btn ds-btn-primary mt-3 w-full"
          disabled={!body.trim()}
          onClick={plant}
        >
          Plant in the garden 🌼
        </button>
      </Panel>

      <div className="space-y-2">
        {memories.length === 0 ? (
          <p className="ds-subtitle px-1 text-center">
            The garden is quiet. It is waiting for its first flower.
          </p>
        ) : (
          memories.map((memory) => (
            <Panel key={memory.id} tight className="flex gap-3">
              <span
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/5 text-lg"
                aria-hidden
              >
                {MOOD_EMOJI[memory.mood] ?? '🌸'}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] font-extrabold text-white">{memory.title}</p>
                <p className="mt-1 whitespace-pre-wrap text-[12px] leading-relaxed text-white/70">
                  {memory.body}
                </p>
                <p className="mt-1.5 text-[10px] text-white/35">
                  {formatRelative(memory.createdAt)}
                </p>
              </div>
              <button
                type="button"
                className="ds-icon-btn !h-7 !w-7 !rounded-lg !text-[10px]"
                onClick={() => removeMemory(memory.id)}
                aria-label={`Remove memory ${memory.title}`}
              >
                ✕
              </button>
            </Panel>
          ))
        )}
      </div>
    </div>
  );
}
