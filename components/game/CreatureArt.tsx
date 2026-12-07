'use client';

import clsx from 'clsx';
import type { CSSProperties } from 'react';
import { SPECIES_ART } from '@/lib/game/art';
import type { Species } from '@/lib/game/content';

/** A painted, circular creature portrait. Purely decorative — the name lives in text. */
export function CreatureArt({
  species,
  size = 64,
  className,
  dim,
}: {
  species: Species;
  size?: number;
  className?: string;
  dim?: boolean;
}) {
  return (
    <span
      className={clsx('ds-creature-art', dim && 'is-idle', className)}
      style={
        {
          '--art': `url(${SPECIES_ART[species.id]})`,
          '--aura': species.aura,
          '--art-size': `${size}px`,
        } as CSSProperties
      }
      aria-hidden
    />
  );
}
