import GameShell from '@/components/game/GameShell';

export const metadata = {
  title: 'Your world',
};

export default function PlayLayout({ children }: { children: React.ReactNode }) {
  return <GameShell>{children}</GameShell>;
}
