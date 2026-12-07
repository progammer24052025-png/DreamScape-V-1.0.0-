'use client';

import { useState } from 'react';
import { useInstall } from './PwaProvider';
import { Sheet } from '@/components/game/ui';

export function InstallButton({ className = '' }: { className?: string }) {
  const { canInstall, isInstalled, install } = useInstall();
  const [iosOpen, setIosOpen] = useState(false);

  if (isInstalled) {
    return (
      <span className={`ds-chip ${className}`} title="This app is installed">
        ✓ Installed
      </span>
    );
  }

  return (
    <>
      <button
        type="button"
        className={`ds-btn ds-btn-ghost !px-3 !py-1.5 !text-[12px] ${className}`}
        onClick={() => {
          if (canInstall) void install();
          else setIosOpen(true);
        }}
      >
        <span aria-hidden>⤓</span> Install app
      </button>
      <Sheet open={iosOpen} onClose={() => setIosOpen(false)} label="Install on iPhone or iPad">
        <h3 className="ds-title !text-[19px]">Add DreamScape to your home screen</h3>
        <p className="ds-subtitle mt-2">
          On iPhone or iPad, open DreamScape in Safari, tap the Share button, then choose{' '}
          <span className="font-bold text-white/90">Add to Home Screen</span>. On Android, use the
          browser menu and tap <span className="font-bold text-white/90">Install app</span>.
        </p>
        <ol className="mt-3 space-y-1.5 text-[13px] text-white/70">
          <li>1. Tap ⬆️ Share in Safari</li>
          <li>2. Scroll and tap “Add to Home Screen”</li>
          <li>3. Confirm — DreamScape opens full screen, even offline</li>
        </ol>
        <button
          type="button"
          className="ds-btn ds-btn-primary mt-4 w-full"
          onClick={() => setIosOpen(false)}
        >
          Got it
        </button>
      </Sheet>
    </>
  );
}

export function InstallCard() {
  const { canInstall, isInstalled, isIOS, install } = useInstall();
  const [iosOpen, setIosOpen] = useState(false);

  return (
    <div className="ds-panel p-4">
      <div className="flex items-start gap-3">
        <span
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10 text-xl"
          aria-hidden
        >
          📲
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] font-extrabold text-white">Install DreamScape</p>
          <p className="ds-subtitle mt-1">
            {isInstalled
              ? 'Installed. DreamScape now opens like a real app and keeps working offline.'
              : 'Add DreamScape to your desktop or home screen. It launches full screen, remembers your world and works without a connection.'}
          </p>
          {isInstalled ? (
            <span className="ds-chip mt-3">✓ Installed on this device</span>
          ) : (
            <button
              type="button"
              className="ds-btn ds-btn-primary mt-3 !py-2 !text-[13px]"
              onClick={() => {
                if (canInstall) void install();
                else setIosOpen(true);
              }}
            >
              {canInstall
                ? 'Install on this device'
                : isIOS
                  ? 'How to install on iOS'
                  : 'How to install'}
            </button>
          )}
        </div>
      </div>

      <Sheet open={iosOpen} onClose={() => setIosOpen(false)} label="How to install">
        <h3 className="ds-title !text-[19px]">Add DreamScape to your home screen</h3>
        <p className="ds-subtitle mt-2">
          Chrome and Edge will offer an install button in the address bar. On iPhone or iPad, open
          DreamScape in Safari, tap Share, then{' '}
          <span className="font-bold text-white/90">Add to Home Screen</span>.
        </p>
        <button
          type="button"
          className="ds-btn ds-btn-primary mt-4 w-full"
          onClick={() => setIosOpen(false)}
        >
          Got it
        </button>
      </Sheet>
    </div>
  );
}
