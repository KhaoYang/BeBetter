import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import StickyNote from '../components/StickyNote';

type Community = {
  id: string;
  name: string;
  member_count: number;
};

const NOTE_COLORS = [
  'bg-note-green',
  'bg-note-blue',
  'bg-note-yellow',
  'bg-note-pink',
  'bg-note-cream',
];

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [joinedCommunities, setJoinedCommunities] = useState<Community[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    async function loadCommunities() {
      setLoading(true);
      try {
        const all = await api.get<Community[]>('/api/communities/');
        const joined: Community[] = [];
        await Promise.all(
          all.map(async (c) => {
            try {
              const members = await api.get<{ user_id: string }[]>(
                `/api/communities/${c.id}/members`
              );
              if (members.some((m) => m.user_id === user?.id)) {
                joined.push(c);
              }
            } catch {
              // ignore individual failures
            }
          })
        );
        setJoinedCommunities(joined);
      } finally {
        setLoading(false);
      }
    }
    loadCommunities();
  }, [user]);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="px-6 pt-12 max-w-md mx-auto pb-16">
      {/* Profile card */}
      <div className="mt-4 mb-10">
        <StickyNote color="bg-note-blue" rotate={-1} className="w-full">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="font-display text-4xl font-bold text-ink">{user?.username}</h1>
              <p className="font-sans text-sm text-ink/60 mt-1">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="font-sans text-sm text-red-800 bg-note-pink border border-red-200/50 rounded-full px-4 py-1 hover:brightness-95 transition-all flex-shrink-0"
            >
              Sign out
            </button>
          </div>
        </StickyNote>
      </div>

      <h2 className="font-display text-3xl font-bold text-ink mb-5">Your Groups</h2>

      {loading ? (
        <p className="font-sans text-sm text-ink/60">Loading…</p>
      ) : joinedCommunities.length === 0 ? (
        <p className="font-sans text-sm text-ink/60">
          Not a member of any groups yet.
        </p>
      ) : (
        <div className="flex flex-col gap-5">
          {joinedCommunities.map((c, i) => (
            <button
              key={c.id}
              onClick={() => navigate(`/groups/${c.id}`)}
              className="text-left w-full"
            >
              <StickyNote
                color={NOTE_COLORS[i % NOTE_COLORS.length]}
                rotate={i % 2 === 0 ? -1 : 1}
                className="w-full hover:brightness-95 transition-all"
              >
                <p className="font-display text-2xl font-bold text-ink">{c.name}</p>
                <p className="font-sans text-xs text-ink/50 mt-1">
                  {c.member_count} {c.member_count === 1 ? 'member' : 'members'}
                </p>
              </StickyNote>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
