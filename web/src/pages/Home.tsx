import { useAuth } from '../contexts/AuthContext';
import StickyNote from '../components/StickyNote';
import PillButton from '../components/PillButton';

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="px-6 pt-12 flex flex-col items-center gap-12">
      <StickyNote color="bg-note-cream" rotate={-2} className="w-[480px]">
        <p className="font-sans text-lg text-ink/70 mb-3">
          {user ? `Hey, ${user.username}!` : 'Tasks for today:'}
        </p>
        <h1 className="font-sans font-extrabold text-6xl text-ink">Be Better</h1>
      </StickyNote>

      <StickyNote color="bg-note-pink" rotate={3} className="w-[480px]">
        <h2 className="font-sans font-bold text-xl text-ink mb-2">
          Keep your streak going
        </h2>
        <p className="font-sans text-base text-ink mb-4">
          Upload proof to your groups and get peers to validate your progress.
        </p>
        <PillButton to="/groups" size="sm">
          View Groups
        </PillButton>
      </StickyNote>
    </div>
  );
}
