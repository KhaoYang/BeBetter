import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import StickyNote from '../components/StickyNote';
import PillButton from '../components/PillButton';
import Toast from '../components/Toast';

type Community = {
  id: string;
  name: string;
  description: string;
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

function rotateForId(id: string) {
  let hash = 0;
  for (const ch of id) hash = (hash * 17 + ch.charCodeAt(0)) & 0xffffffff;
  return (Math.abs(hash) % 7) - 3;
}

export default function Groups() {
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

  const joined = communities.filter((c) => memberOf.has(c.id));

  return (
    <div className="px-6 pt-12 flex flex-col items-center gap-10">
      <PillButton size="lg" to="/groups/browse">
        Browse Groups
      </PillButton>

      {loading ? (
        <p className="font-sans text-ink/60">Loading…</p>
      ) : (
        <div className="flex flex-wrap justify-center gap-10 mt-4 max-w-5xl">
          {joined.map((community) => (
            <div key={community.id} className="flex flex-col items-center gap-3">
              <button
                onClick={() => navigate(`/groups/${community.id}`)}
                aria-label={`Open ${community.name}`}
                className="block"
              >
                <StickyNote
                  color={colorForId(community.id)}
                  rotate={rotateForId(community.id)}
                  className="w-40 h-44 flex items-center justify-center"
                >
                  <span className="font-sans font-bold text-ink text-lg text-center px-2">
                    {community.name}
                  </span>
                </StickyNote>
              </button>
              <PillButton
                variant="secondary"
                size="sm"
                onClick={() => handleLeave(community)}
              >
                Leave
              </PillButton>
            </div>
          ))}

          {joined.length === 0 && (
            <p className="font-sans text-ink/60 mt-12">
              No groups yet. Click "Browse Groups" to get started.
            </p>
          )}
        </div>
      )}

      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </div>
  );
}
