import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import PillButton from '../components/PillButton';
import Toast from '../components/Toast';

type Community = {
  id: string;
  name: string;
  description: string;
  goal_template: string | null;
  member_count: number;
};

const NOTE_COLORS = [
  'bg-note-green',
  'bg-note-blue',
  'bg-note-yellow',
  'bg-note-pink',
  'bg-note-cream',
];

function colorForId(id: string) {
  let hash = 0;
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) & 0xffffffff;
  return NOTE_COLORS[Math.abs(hash) % NOTE_COLORS.length];
}

export default function BrowseGroups() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [communities, setCommunities] = useState<Community[]>([]);
  const [memberOf, setMemberOf] = useState<Set<string>>(new Set());
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    loadData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  async function loadData() {
    setLoading(true);
    try {
      const all = await api.get<Community[]>('/api/communities/');
      setCommunities(all);
      const joined = new Set<string>();
      await Promise.all(
        all.map(async (c) => {
          try {
            const members = await api.get<{ user_id: string }[]>(
              `/api/communities/${c.id}/members`
            );
            if (members.some((m) => m.user_id === user?.id)) {
              joined.add(c.id);
            }
          } catch {
            // ignore individual failures
          }
        })
      );
      setMemberOf(joined);
    } finally {
      setLoading(false);
    }
  }

  async function handleJoin(community: Community) {
    try {
      await api.post(`/api/communities/${community.id}/join`);
      setMemberOf((prev) => new Set([...prev, community.id]));
      setToastMessage(`Joined ${community.name}!`);
    } catch (err) {
      setToastMessage(err instanceof Error ? err.message : 'Error joining group');
    }
  }

  async function handleLeave(community: Community) {
    try {
      await api.post(`/api/communities/${community.id}/leave`);
      setMemberOf((prev) => {
        const next = new Set(prev);
        next.delete(community.id);
        return next;
      });
      setToastMessage(`Left ${community.name}`);
    } catch (err) {
      setToastMessage(err instanceof Error ? err.message : 'Error leaving group');
    }
  }

  return (
    <div className="px-6 pt-10 max-w-2xl mx-auto pb-16">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-4xl font-bold text-ink">Browse Groups</h1>
        <PillButton size="sm" to="/groups/new">
          + New Group
        </PillButton>
      </div>

      {loading ? (
        <p className="font-sans text-ink/60">Loading…</p>
      ) : communities.length === 0 ? (
        <p className="font-sans text-ink/60">No communities yet. Create one!</p>
      ) : (
        <div className="flex flex-col gap-5">
          {communities.map((c, i) => {
            const isMember = memberOf.has(c.id);
            const color = colorForId(c.id);
            const rotate = ['-1deg', '0.5deg', '1.5deg', '-0.5deg', '1deg'][i % 5];
            return (
              <div
                key={c.id}
                className={`relative ${color} shadow-note p-4 flex items-start justify-between gap-4`}
                style={{ transform: `rotate(${rotate})` }}
              >
                {/* tape strip */}
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-5 bg-tape/70 rounded-sm" />
                <div className="flex-1 min-w-0 pt-1">
                  <button
                    onClick={() => navigate(`/groups/${c.id}`)}
                    className="font-display text-2xl font-bold text-ink hover:text-accent text-left leading-tight"
                  >
                    {c.name}
                  </button>
                  <p className="font-sans text-sm text-ink/70 mt-1">{c.description}</p>
                  {c.goal_template && (
                    <p className="font-sans text-xs text-ink/60 mt-1 italic">
                      🎯 {c.goal_template}
                    </p>
                  )}
                  <p className="font-sans text-xs text-ink/50 mt-2">
                    {c.member_count} {c.member_count === 1 ? 'member' : 'members'}
                  </p>
                </div>
                <div className="flex-shrink-0 pt-1">
                  {isMember ? (
                    <button
                      onClick={() => handleLeave(c)}
                      className="bg-note-pink text-red-900 font-sans text-sm font-semibold px-4 py-1 rounded-full hover:brightness-95 transition-all border border-red-200/40"
                    >
                      Leave
                    </button>
                  ) : (
                    <button
                      onClick={() => handleJoin(c)}
                      className="bg-accent text-white font-sans text-sm font-semibold px-4 py-1 rounded-full hover:opacity-90 transition-opacity"
                    >
                      Join
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </div>
  );
}
