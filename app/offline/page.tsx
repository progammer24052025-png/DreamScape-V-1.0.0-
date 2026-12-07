import Link from 'next/link';

export const metadata = {
  title: 'Offline',
};

export default function OfflinePage() {
  return (
    <div className="relative grid min-h-[100dvh] place-items-center px-6">
      <div className="ds-stars" aria-hidden />
      <div className="ds-panel relative z-10 max-w-[380px] p-6 text-center">
        <p className="text-4xl" aria-hidden>
          🌙
        </p>
        <h1 className="ds-title mt-3 !text-[22px]">The island is quiet</h1>
        <p className="ds-subtitle mt-2">
          You are offline. Your world is safe on this device — open DreamScape once you are
          connected again and everything will be exactly where you left it.
        </p>
        <Link href="/play" className="ds-btn ds-btn-primary mt-4 w-full">
          Try again
        </Link>
      </div>
    </div>
  );
}
