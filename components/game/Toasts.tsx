'use client';

import { useEffect } from 'react';
import { useGameStore, type Notice } from '@/lib/game/store';

function Toast({ notice }: { notice: Notice }) {
  const dismiss = useGameStore((state) => state.dismissNotice);

  useEffect(() => {
    const timer = window.setTimeout(() => dismiss(notice.id), 5200);
    return () => window.clearTimeout(timer);
  }, [notice.id, dismiss]);

  return (
    <div className="ds-toast" role="status">
      <span className="text-xl leading-none" aria-hidden>
        {notice.emoji}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[12.5px] font-extrabold text-white">{notice.title}</p>
        <p className="mt-0.5 text-[11.5px] leading-snug text-white/65">{notice.body}</p>
      </div>
      <button
        type="button"
        className="ds-icon-btn !h-6 !w-6 !rounded-lg text-[11px]"
        onClick={() => dismiss(notice.id)}
        aria-label="Dismiss"
      >
        ✕
      </button>
    </div>
  );
}

export default function Toasts() {
  const notices = useGameStore((state) => state.notices);
  if (notices.length === 0) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-2 z-[70] flex flex-col items-center gap-2 px-3 pt-[env(safe-area-inset-top,0px)]">
      {notices.slice(-3).map((notice) => (
        <div key={notice.id} className="pointer-events-auto w-full flex justify-center">
          <Toast notice={notice} />
        </div>
      ))}
    </div>
  );
}
