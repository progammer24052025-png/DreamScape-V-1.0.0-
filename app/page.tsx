import Link from 'next/link';
import { InstallButton } from '@/components/pwa/InstallButton';
import { Icon, type IconName } from '@/components/game/Icon';
import { SCENE_ART } from '@/lib/game/art';

const FEATURES: { icon: IconName; title: string; body: string }[] = [
  {
    icon: 'island',
    title: 'Build your island',
    body: 'Paint the ground, raise dream trees, hang your own moon. Every tile is yours to decide.',
  },
  {
    icon: 'paw',
    title: 'Raise companions',
    body: 'Eight painted creatures, each with a favourite thing. Care for them and they grow through four stages.',
  },
  {
    icon: 'book',
    title: 'Grow memories',
    body: 'Write a moment down and a flower appears in your garden. The island keeps score of nothing.',
  },
  {
    icon: 'compass',
    title: 'Wander other worlds',
    body: 'Six new dream islands drift past every day. Search them for artifacts and leave a trace behind.',
  },
];

export default function LandingPage() {
  return (
    <div className="relative min-h-[100dvh]">
      <div className="ds-stars" aria-hidden />

      <div className="relative z-10 mx-auto w-full max-w-[1060px] px-5 pb-12 pt-[calc(18px+env(safe-area-inset-top,0px))]">
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="ds-avatar !h-9 !w-9 !rounded-xl !text-base" aria-hidden>
              🌙
            </span>
            <div className="leading-none">
              <p className="text-[13.5px] font-extrabold tracking-[-0.025em] text-white">
                DreamScape
              </p>
              <p className="mt-1 text-[8.5px] font-bold uppercase tracking-[0.16em] text-white/35">
                a world that remembers you
              </p>
            </div>
          </div>
          <InstallButton />
        </header>

        <section className="mt-9 grid items-center gap-9 lg:mt-16 lg:grid-cols-[1.03fr_0.97fr] lg:gap-14">
          <div className="ds-rise order-2 lg:order-1">
            <span className="ds-chip ds-chip-gold">
              <Icon name="spark" size={13} strokeWidth={1.8} />
              Your own island, in your pocket
            </span>
            <h1 className="mt-4 text-[clamp(36px,8.2vw,60px)] font-extrabold leading-[0.97] tracking-[-0.045em] text-white">
              Build a world
              <br />
              that{' '}
              <span className="bg-gradient-to-r from-[#b9a6ff] via-[#7fe7ff] to-[#ffd66b] bg-clip-text text-transparent">
                remembers you
              </span>
              .
            </h1>
            <p className="mt-4 max-w-[46ch] text-[14.5px] leading-relaxed text-white/60">
              Design an island tile by tile, raise companion creatures that grow with care, plant
              memories that bloom, and wander other dreamers&apos; worlds. No feeds, no rankings, no
              rush.
            </p>

            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
              <Link href="/play" className="ds-btn ds-btn-primary text-[15px] sm:px-8">
                Enter your world
                <Icon name="chevron" size={16} strokeWidth={2.2} />
              </Link>
              <Link href="/play/explore" className="ds-btn ds-btn-ghost">
                <Icon name="compass" size={16} />
                Peek at dream islands
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-semibold text-white/40">
              <span className="flex items-center gap-1.5">
                <Icon name="check" size={13} strokeWidth={2.2} />
                Works offline
              </span>
              <span className="flex items-center gap-1.5">
                <Icon name="check" size={13} strokeWidth={2.2} />
                Installs on desktop &amp; phone
              </span>
              <span className="flex items-center gap-1.5">
                <Icon name="check" size={13} strokeWidth={2.2} />
                Saved on your device
              </span>
            </div>
          </div>

          <div className="relative order-1 mx-auto w-full max-w-[440px] lg:order-2">
            <div className="ds-halo" aria-hidden />
            <div className="ds-hero-frame">
              <div
                className="ds-hero-art"
                style={{ backgroundImage: `url(${SCENE_ART.hero})` }}
                aria-hidden
              />
              <div className="ds-hero-badges">
                <span className="ds-chip ds-chip-gold !h-8 !text-[11px]">
                  <Icon name="droplet" size={13} strokeWidth={1.9} />
                  16 essence
                </span>
                <span className="ds-chip !h-8 !border-white/25 !bg-black/35 !text-[11px]">
                  <Icon name="paw" size={13} strokeWidth={1.8} />
                  1 companion
                </span>
              </div>
            </div>
            <p className="mt-3 text-center text-[10.5px] text-white/30">
              A first island, painted and waiting.
            </p>
          </div>
        </section>

        <section className="mt-14 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {FEATURES.map((feature) => (
            <div key={feature.title} className="ds-feature-card">
              <span className="ds-feature-icon">
                <Icon name={feature.icon} size={20} strokeWidth={1.6} />
              </span>
              <p className="mt-3 text-[13.5px] font-extrabold tracking-[-0.01em] text-white">
                {feature.title}
              </p>
              <p className="ds-subtitle mt-1.5">{feature.body}</p>
            </div>
          ))}
        </section>

        <section className="ds-panel mt-4 flex flex-col items-center gap-3 p-6 text-center">
          <p className="ds-eyebrow">No login. No timer. No score.</p>
          <p className="max-w-[34ch] text-[15px] font-bold leading-snug text-white">
            Open it tonight, and your island will be exactly where you left it.
          </p>
          <Link href="/play" className="ds-btn ds-btn-primary mt-1 px-7">
            Start dreaming
          </Link>
        </section>

        <footer className="mt-8 flex flex-col items-center gap-1 text-center">
          <p className="text-[11px] text-white/35">
            Install it once. It opens like an app, even on a plane.
          </p>
          <p className="text-[11px] text-white/20">DreamScape · a calm place that remembers you</p>
        </footer>
      </div>
    </div>
  );
}
